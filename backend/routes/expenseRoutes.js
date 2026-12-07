// backend/routes/expenseRoutes.js
const express = require('express');
const {
  createExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
} = require('../controllers/expenseController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, restrictTo('shop_owner'));

router.route('/').post(createExpense).get(getExpenses);
router.route('/:id').patch(updateExpense).delete(deleteExpense);

module.exports = router;