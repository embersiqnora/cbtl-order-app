// server.js
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json()); // Parse JSON body

// In-memory orders storage
let orders = [];

// POST endpoint to receive orders from Excel upload
app.post('/orders', (req, res) => {
  const { destination, orders: uploadedOrders } = req.body;

  if (!destination || !uploadedOrders || uploadedOrders.length === 0) {
    return res.status(400).json({ message: 'Destination and orders are required' });
  }

  const processedOrders = uploadedOrders.map((order, index) => ({
    id: orders.length + index + 1,
    destination,
    outlet: order.outlet,
    tel: order.tel,
    sku: order.sku,
    uom: order.uom,
    qty: order.qty,
    status: 'Pending Approval' // default status
  }));

  orders.push(...processedOrders);
  console.log(`Received ${processedOrders.length} orders for ${destination}`);
  res.status(201).json({ message: 'Orders received', orders: processedOrders });
});

// GET endpoint to view all orders
app.get('/orders', (req, res) => {
  res.json(orders);
});

// PATCH endpoint to update order status
app.patch('/orders/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;
  const order = orders.find(o => o.id === id);

  if (!order) return res.status(404).json({ message: 'Order not found' });

  order.status = status;
  res.json(order);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

