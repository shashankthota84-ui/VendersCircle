// Part 6 (Manivardhan) - Order Management, Admin & Real-time Communication
// Covers Module 7 (Readable, Writable, Transform Streams, Buffer & Stream Piping)
const { Readable, Transform } = require('stream');

/**
 * Stream an array of MongoDB documents as CSV directly to Express Writable response (res)
 */
const streamOrdersAsCsv = (orders, res) => {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="vendorcircle-orders.csv"');

  const header = 'OrderId,Product,Quantity,Unit,PricePerUnit,TotalAmount,Status,DeliveryAddress,CreatedAt\n';
  res.write(Buffer.from(header, 'utf8'));

  const readable = Readable.from(orders);

  const jsonToCsvTransform = new Transform({
    objectMode: true,
    transform(order, encoding, callback) {
      try {
        const item = order.items?.[0] || {};
        const clean = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        const row = [
          clean(order._id),
          clean(item.product || 'Order'),
          item.quantity || 0,
          clean(item.unit || 'kg'),
          item.pricePerUnit || 0,
          order.totalAmount || 0,
          clean(order.orderStatus),
          clean(order.deliveryAddress),
          clean(order.createdAt ? new Date(order.createdAt).toISOString() : ''),
        ].join(',') + '\n';

        callback(null, Buffer.from(row, 'utf8'));
      } catch (err) {
        callback(err);
      }
    },
  });

  readable.on('error', (err) => res.destroy(err));
  jsonToCsvTransform.on('error', (err) => res.destroy(err));

  readable.pipe(jsonToCsvTransform).pipe(res);
};

module.exports = { streamOrdersAsCsv };
