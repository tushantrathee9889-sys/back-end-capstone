const express = require('express');
const {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.post('/', createOrder);
router.get('/my', getMyOrders);
router.get('/', authorizeRoles('admin'), getAllOrders);
router.get('/:id', getOrderById);
router.patch('/:id/cancel', cancelMyOrder);
router.patch('/:id/status', authorizeRoles('admin'), updateOrderStatus);

module.exports = router;
