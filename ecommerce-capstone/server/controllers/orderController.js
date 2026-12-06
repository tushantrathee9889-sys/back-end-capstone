const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Address = require('../models/Address');
const { isValidObjectId } = require('../middleware/validateMiddleware');

const TAX_RATE = 0.05; // 5% demo GST
const FREE_SHIPPING_THRESHOLD = 999;
const FLAT_SHIPPING_FEE = 79;

const ALLOWED_PAYMENT_METHODS = ['MOCK_UPI', 'MOCK_CARD_SANDBOX', 'MOCK_COD'];
const ALLOWED_PAYMENT_RESULTS = ['SUCCESS', 'FAIL'];
const ALLOWED_ORDER_STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

const isTransactionUnsupportedError = (err) => {
  const msg = String(err?.message || '');
  return (
    msg.includes('Transaction numbers are only allowed on a replica set') ||
    msg.includes('replica set') ||
    err?.code === 20
  );
};

// Executes inside a native MongoDB ACID transaction on Atlas/Replica Sets,
// with a full compensating rollback fallback for local standalone MongoDB.
const runWithTransactionOrFallback = async (txWork, fallbackWork) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await txWork(session);
    });
    return result;
  } catch (err) {
    if (isTransactionUnsupportedError(err)) {
      return fallbackWork();
    }
    throw err;
  } finally {
    await session.endSession();
  }
};

// POST /api/orders
const createOrder = async (req, res, next) => {
  try {
    const {
      addressId,
      paymentMethod = 'MOCK_UPI',
      simulatePaymentResult = 'SUCCESS',
    } = req.body;

    if (!addressId || !isValidObjectId(addressId)) {
      return res.status(400).json({ message: 'Please select a valid delivery address' });
    }
    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({
        message: `Invalid paymentMethod. Allowed values: ${ALLOWED_PAYMENT_METHODS.join(', ')}`,
      });
    }
    if (!ALLOWED_PAYMENT_RESULTS.includes(simulatePaymentResult)) {
      return res.status(400).json({
        message: 'Invalid simulatePaymentResult. Expected strictly "SUCCESS" or "FAIL".',
      });
    }

    // Clearly labelled Mock Payment simulation (never collects real card data)
    if (simulatePaymentResult === 'FAIL') {
      return res.status(402).json({
        message: 'Mock Payment Failed (Simulated). No order was placed and no real money was charged.',
        paymentStatus: 'Failed (Mock)',
      });
    }

    const address = await Address.findOne({ _id: addressId, userId: req.user._id });
    if (!address) {
      return res.status(404).json({ message: 'Selected delivery address not found' });
    }

    const executeOrderCreation = async (session) => {
      const sessionOpts = session ? { session } : {};
      const cart = await Cart.findOne({ userId: req.user._id }, null, sessionOpts).populate(
        'items.productId'
      );

      if (!cart || cart.items.length === 0) {
        const err = new Error('Your cart is empty');
        err.statusCode = 400;
        throw err;
      }

      const itemsSnapshot = [];
      const decrementedItems = [];
      let createdOrderId = null;
      let subtotal = 0;

      try {
        for (const item of cart.items) {
          const product = item.productId;
          if (!product || product.status !== 'active') {
            const err = new Error('One of the products in your cart is no longer available');
            err.statusCode = 400;
            throw err;
          }

          const updated = await Product.findOneAndUpdate(
            { _id: product._id, status: 'active', stock: { $gte: item.quantity } },
            { $inc: { stock: -item.quantity } },
            { new: true, ...sessionOpts }
          );

          if (!updated) {
            const err = new Error(
              `Insufficient stock for "${product.name}". Please review your cart and try again.`
            );
            err.statusCode = 409;
            throw err;
          }

          decrementedItems.push({ productId: product._id, quantity: item.quantity });
          subtotal += product.price * item.quantity;
          itemsSnapshot.push({
            productId: product._id,
            name: product.name,
            image: product.images[0] || '',
            price: product.price,
            quantity: item.quantity,
            selectedVariant: item.selectedVariant || {},
          });
        }

        const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
        const tax = Number((subtotal * TAX_RATE).toFixed(2));
        const grandTotal = Number((subtotal + shippingFee + tax).toFixed(2));

        const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(
          100 + Math.random() * 900
        )}`;
        const mockTransactionId = `MOCK-TXN-${Date.now().toString(36).toUpperCase()}`;
        const paymentStatus = paymentMethod === 'MOCK_COD' ? 'Pending' : 'Paid (Mock)';

        const [createdOrder] = await Order.create(
          [
            {
              userId: req.user._id,
              orderNumber,
              addressSnapshot: {
                label: address.label,
                fullName: address.fullName,
                phone: address.phone,
                street: address.street,
                city: address.city,
                state: address.state,
                postalCode: address.postalCode,
                country: address.country,
              },
              itemsSnapshot,
              totals: {
                subtotal: Number(subtotal.toFixed(2)),
                shippingFee,
                tax,
                grandTotal,
              },
              paymentMethod,
              paymentStatus,
              mockTransactionId,
              orderStatus: 'Placed',
              stockRestored: false,
              statusHistory: [
                {
                  status: 'Placed',
                  note: `Order placed via ${paymentMethod} (${paymentStatus})`,
                },
              ],
            },
          ],
          sessionOpts
        );

        createdOrderId = createdOrder._id;

        cart.items = [];
        await cart.save(sessionOpts);

        return createdOrder;
      } catch (err) {
        // Full compensating rollback in standalone fallback mode (deletes orphan order + restores stock)
        if (!session) {
          if (createdOrderId) {
            await Order.deleteOne({ _id: createdOrderId }).catch(() => {});
          }
          for (const dec of decrementedItems) {
            await Product.findByIdAndUpdate(dec.productId, { $inc: { stock: dec.quantity } }).catch(
              () => {}
            );
          }
        }
        throw err;
      }
    };

    const order = await runWithTransactionOrFallback(
      (session) => executeOrderCreation(session),
      () => executeOrderCreation(null)
    );

    res.status(201).json({ order, message: 'Order placed successfully!' });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    next(error);
  }
};

// GET /api/orders/my
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('userId', 'name email');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const isOwner = order.userId._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

// Helper: Atomically cancel an order and restore stock exactly once,
// with full compensating rollback if standalone fallback fails mid-way.
const cancelOrderAtomically = async ({ filter, note }) => {
  const doCancel = async (session) => {
    const sessionOpts = session ? { session } : {};
    const beforeSnapshot = await Order.findOne(
      { ...filter, orderStatus: { $ne: 'Cancelled' }, stockRestored: false },
      null,
      sessionOpts
    );

    if (!beforeSnapshot) {
      return null;
    }

    const prevStatus = beforeSnapshot.orderStatus;
    const prevPaymentStatus = beforeSnapshot.paymentStatus;
    const nextPaymentStatus = prevPaymentStatus === 'Paid (Mock)' ? 'Refunded' : prevPaymentStatus;

    const cancelledOrder = await Order.findOneAndUpdate(
      {
        _id: beforeSnapshot._id,
        orderStatus: prevStatus,
        stockRestored: false,
      },
      {
        $set: {
          orderStatus: 'Cancelled',
          paymentStatus: nextPaymentStatus,
          stockRestored: true,
        },
        $push: {
          statusHistory: {
            status: 'Cancelled',
            note,
          },
        },
      },
      { new: true, ...sessionOpts }
    );

    if (!cancelledOrder) {
      return null;
    }

    const restoredItems = [];
    try {
      for (const item of cancelledOrder.itemsSnapshot) {
        const prod = await Product.findByIdAndUpdate(
          item.productId,
          { $inc: { stock: item.quantity } },
          { new: true, ...sessionOpts }
        );
        if (prod) {
          restoredItems.push({ productId: item.productId, quantity: item.quantity });
        }
      }
      return cancelledOrder;
    } catch (err) {
      // Full compensating rollback in standalone fallback mode if stock restoration fails mid-way
      if (!session) {
        for (const r of restoredItems) {
          await Product.findByIdAndUpdate(r.productId, { $inc: { stock: -r.quantity } }).catch(
            () => {}
          );
        }
        await Order.findByIdAndUpdate(cancelledOrder._id, {
          $set: {
            orderStatus: prevStatus,
            paymentStatus: prevPaymentStatus,
            stockRestored: false,
          },
          $pop: { statusHistory: 1 },
        }).catch(() => {});
      }
      throw err;
    }
  };

  return runWithTransactionOrFallback(
    (session) => doCancel(session),
    () => doCancel(null)
  );
};

// PATCH /api/orders/:id/cancel (Customer cancels own Placed/Confirmed order)
const cancelMyOrder = async (req, res, next) => {
  try {
    const existing = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!existing) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (!['Placed', 'Confirmed'].includes(existing.orderStatus)) {
      return res
        .status(400)
        .json({ message: `Order cannot be cancelled once it is ${existing.orderStatus}` });
    }

    const order = await cancelOrderAtomically({
      filter: {
        _id: existing._id,
        userId: req.user._id,
        orderStatus: { $in: ['Placed', 'Confirmed'] },
      },
      note: 'Cancelled by customer',
    });

    if (!order) {
      return res.status(409).json({ message: 'Order was already cancelled or updated' });
    }

    res.json({ order, message: 'Order cancelled and stock restored' });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders (Admin)
const getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'All' ? { orderStatus: status } : {};
    const orders = await Order.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/orders/:id/status (Admin)
const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, note } = req.body;
    if (!ALLOWED_ORDER_STATUSES.includes(orderStatus)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.orderStatus === 'Cancelled') {
      return res.status(400).json({
        message: 'Cancelled orders are final and cannot be changed back to another status.',
      });
    }

    if (order.orderStatus === 'Delivered' && orderStatus === 'Cancelled') {
      return res.status(400).json({
        message: 'Delivered orders cannot be cancelled.',
      });
    }

    if (order.orderStatus === orderStatus) {
      const populated = await order.populate('userId', 'name email');
      return res.json({ order: populated, message: `Order is already ${orderStatus}` });
    }

    // Enforce a predictable fulfilment lifecycle. Cancellation is handled separately.
    const allowedNextStatuses = {
      Placed: ['Confirmed'],
      Confirmed: ['Shipped'],
      Shipped: ['Delivered'],
      Delivered: [],
      Cancelled: [],
    };
    if (
      orderStatus !== 'Cancelled' &&
      !allowedNextStatuses[order.orderStatus]?.includes(orderStatus)
    ) {
      return res.status(400).json({
        message: `Invalid status transition: ${order.orderStatus} → ${orderStatus}.`,
      });
    }

    if (orderStatus === 'Cancelled') {
      const cancelled = await cancelOrderAtomically({
        filter: { _id: order._id },
        note: note || 'Cancelled by Admin',
      });
      if (!cancelled) {
        return res.status(409).json({ message: 'Order was already cancelled' });
      }
      const populated = await cancelled.populate('userId', 'name email');
      return res.json({ order: populated, message: 'Order cancelled and stock restored atomically' });
    }

    order.orderStatus = orderStatus;
    if (orderStatus === 'Delivered' && order.paymentStatus === 'Pending') {
      order.paymentStatus = 'Paid (Mock)';
    }
    order.statusHistory.push({
      status: orderStatus,
      note: note || `Status updated to ${orderStatus} by Admin`,
    });

    await order.save();
    const populated = await order.populate('userId', 'name email');
    res.json({ order: populated, message: `Order marked as ${orderStatus}` });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
};
