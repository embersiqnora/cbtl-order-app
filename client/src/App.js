import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import logo from './cbtl-logo.jpg';
import './App.css';

function App() {
  const [orders, setOrders] = useState([]);
  const [productionCentre, setProductionCentre] = useState('');
  const [previewOrders, setPreviewOrders] = useState([]);

  useEffect(() => {
    // Fetch existing orders from server
    fetch('http://localhost:5000/orders')
      .then(res => res.json())
      .then(data => setOrders(data))
      .catch(err => console.error(err));
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!productionCentre) return alert('Please select a Production Centre first.');

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

      // Map rows using column positions
      const uploadedOrders = jsonData.map(row => ({
        outlet: row[Object.keys(row)[1]] || '', // Column C
        tel: row[Object.keys(row)[10]] || '',   // Column K
        sku: row[Object.keys(row)[0]] || '',    // Column B
        uom: row[Object.keys(row)[3]] || '',    // Column E
        qty: row[Object.keys(row)[4]] || 0      // Column F
      })).filter(o => o.sku && o.qty); // Only keep rows with SKU and QTY

      setPreviewOrders(uploadedOrders);

      // Send orders to backend
      for (let order of uploadedOrders) {
        const response = await fetch('http://localhost:5000/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            productionCentre,
            outlet: order.outlet,
            tel: order.tel,
            sku: order.sku,
            uom: order.uom,
            quantity: order.qty 
          }),
        });
        const data = await response.json();
        setOrders(prev => [...prev, data.order]);
      }

      alert('Excel orders submitted!');
      setPreviewOrders([]);
    } catch (error) {
      console.error(error);
      alert('Failed to process Excel file.');
    }
  };

  return (
    <div className="App">
      <img src={logo} alt="CBTL Logo" className="App-logo" />

      <h1>CBTL Order App</h1>
      <p>Select the Production Centre and upload your daily order Excel file:</p>

      <label>
        Production Centre:
        <select 
          value={productionCentre} 
          onChange={(e) => setProductionCentre(e.target.value)}
        >
          <option value="">--Select--</option>
          <option value="MBS">MBS</option>
          <option value="Central Kitchen">Central Kitchen</option>
          <option value="Other">Other</option>
        </select>
      </label>
      <br /><br />

      <input type="file" accept=".xlsx,.xls" onChange={handleFileUpload} />

      {previewOrders.length > 0 && (
        <div>
          <h2>Preview Orders</h2>
          <table border="1" style={{ margin: '10px auto', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Outlet</th>
                <th>Tel</th>
                <th>SKU</th>
                <th>UOM</th>
                <th>Quantity</th>
              </tr>
            </thead>
            <tbody>
              {previewOrders.map((o, idx) => (
                <tr key={idx}>
                  <td>{o.outlet}</td>
                  <td>{o.tel}</td>
                  <td>{o.sku}</td>
                  <td>{o.uom}</td>
                  <td>{o.qty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Submitted Orders</h2>
      <ul>
        {orders.map(order => (
          <li key={order.id}>
            Production: {order.productionCentre}, SKU: {order.sku}, Quantity: {order.quantity}, Status: {order.status || 'Pending'}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;







