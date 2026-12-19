import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getOrders, getOrderDetail } from '../services/orderService';
import { getProducts } from '../services/productService';
import Spinner from '../components/Spinner';
import styles from './OrderHistory.module.css';

const STATUS_STYLES = { PENDING: 'badge-blue', CONFIRMED: 'badge-blue', PACKED: 'badge-orange', SHIPPED: 'badge-orange', DELIVERED: 'badge-green', CANCELLED: 'badge-red' };

// ── Product thumbnails (frontend-only: order list has no items/images) ──
const imageCache = new Map(); // product name -> image url | null
const pickImage = (p) =>
  p?.image || p?.thumbnail || p?.primary_image ||
  p?.images?.[0]?.image || p?.images?.[0]?.url || null;

async function loadImage(name) {
  if (imageCache.has(name)) return imageCache.get(name);
  try {
    const res = await getProducts({ search: name, page_size: 20 });
    const list = res.results || res || [];
    const match = list.find((p) => p.name === name); // exact match only
    imageCache.set(name, match ? pickImage(match) : null);
  } catch {
    imageCache.set(name, null);
  }
  return imageCache.get(name);
}

const itemSummary = (items = []) => {
  if (!items.length) return null;
  const more = items.length - 1;
  return more > 0 ? `${items[0].product_name} +${more} more` : items[0].product_name;
};

function OrderThumbs({ items = [], images = {} }) {
  if (!items.length) return null;
  const shown = items.slice(0, 3);
  const extra = items.length - shown.length;
  return (
    <div className={styles.thumbs}>
      {shown.map((it, i) => {
        const src = images[it.product_name];
        return src ? (
          <img key={i} src={src} alt={it.product_name} className={styles.thumb} loading="lazy" />
        ) : (
          <div key={i} className={`${styles.thumb} ${styles['thumb-empty']}`}>♥</div>
        );
      })}
      {extra > 0 && <div className={`${styles.thumb} ${styles['thumb-more']}`}>+{extra}</div>}
    </div>
  );
}

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [orderItems, setOrderItems] = useState({}); // orderId -> items[]
  const [images, setImages] = useState({});         // product name -> url

  useEffect(() => {
    getOrders()
      .then(data => setOrders(data.results || data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  // Load items + images for the 10 newest orders (hooks stay above the early return)
  useEffect(() => {
    if (!orders.length) return undefined;
    let alive = true;
    (async () => {
      const recent = orders.slice(0, 10);
      const details = await Promise.all(
        recent.map((o) =>
          getOrderDetail(o.id).then((d) => [o.id, d.items || []]).catch(() => [o.id, []])
        )
      );
      if (!alive) return;
      setOrderItems(Object.fromEntries(details));

      const names = [...new Set(details.flatMap(([, items]) => items.map((i) => i.product_name)))];
      const found = await Promise.all(names.map(async (n) => [n, await loadImage(n)]));
      if (alive) setImages(Object.fromEntries(found));
    })();
    return () => { alive = false; };
  }, [orders]);

  if (loading) return <Spinner />;

  const filtered = filter === 'All' ? orders : orders.filter(o => o.status === filter);

  return (
    <div>
      <div className={styles.header}>
        <h2>Order History</h2>
        <select value={filter} onChange={e => setFilter(e.target.value)} className={styles['filter-select']}>
          <option>All</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="SHIPPED">Shipped</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* ── Desktop: Table ── */}
      <div className={styles['table-wrap']}>
        <table className={styles.table}>
          <thead>
            <tr>
              {['Order', 'Date', 'Status', 'Total', 'Actions'].map(h => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(order => (
              <tr key={order.id}>
                <td className={styles['col-order']}>
                  <div className={styles['order-cell']}>
                    <OrderThumbs items={orderItems[order.id]} images={images} />
                    <div className={styles['order-info']}>
                      <div>#{order.order_number}</div>
                      {itemSummary(orderItems[order.id]) && (
                        <div className={styles['item-names']}>{itemSummary(orderItems[order.id])}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className={styles['col-date']}>{new Date(order.created_at).toLocaleDateString()}</td>
                <td>
                  <span className={`badge ${STATUS_STYLES[order.status] || 'badge-orange'}`}>{order.status}</span>
                </td>
                <td className={styles['col-total']}>₹{parseFloat(order.total_amount).toLocaleString()}</td>
                <td>
                  <Link to={`/account/orders/${order.id}`} className={`btn-secondary ${styles['view-btn']}`}>View Details</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className={styles['empty-msg']}>No orders found.</p>}
      </div>

      {/* ── Mobile: Cards ── */}
      <div className={styles['card-list']}>
        {filtered.map(order => (
          <div key={order.id} className={styles['order-card']}>
            <div className={styles['card-top']}>
              <strong>#{order.order_number}</strong>
              <span className={`badge ${STATUS_STYLES[order.status] || 'badge-orange'}`}>{order.status}</span>
            </div>
            <OrderThumbs items={orderItems[order.id]} images={images} />
            {itemSummary(orderItems[order.id]) && (
              <p className={styles['card-items']}>{itemSummary(orderItems[order.id])}</p>
            )}
            <div className={styles['card-mid']}>
              <span className={styles['card-date']}>{new Date(order.created_at).toLocaleDateString()}</span>
              <span className={styles['card-total']}>₹{parseFloat(order.total_amount).toLocaleString()}</span>
            </div>
            <div className={styles['card-bottom']}>
              <Link to={`/account/orders/${order.id}`} className={`btn-secondary ${styles['card-view-btn']}`}>View Details</Link>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className={styles['empty-msg']}>No orders found.</p>}
      </div>
    </div>
  );
}
