import { useState, useEffect } from 'react';
import { useParams, Link, useMatch, useNavigate } from 'react-router-dom';
import { getOrderDetail, cancelOrder } from '../services/orderService';
import { clearGuestRecovery, getGuestRecovery } from '../services/guestOrderRecovery';
import { getGuestOrderStatus } from '../services/orderService';
import Spinner from '../components/Spinner';
import toast from 'react-hot-toast';
import Return from '../components/Return';
import styles from './OrderDetails.module.css';
import InvoiceDownloadButton from '../components/InvoiceDownloadButton';
import OrderItemReview from '../components/OrderItemReview';
import { getProducts } from '../services/productService';

const TIMELINE = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'];
const TIMELINE_LABELS = { PENDING: 'Order Placed', CONFIRMED: 'Confirmed', PACKED: 'Packed', SHIPPED: 'Shipped', DELIVERED: 'Delivered' };

const pickImage = (p) =>
  p?.image || p?.thumbnail || p?.primary_image ||
  p?.images?.[0]?.image || p?.images?.[0]?.url || null;

export default function OrderDetails() {
  const { id } = useParams();
  const guestRoute = useMatch('/guest-order/:id');
  const navigate = useNavigate();
  const isGuestRoute = Boolean(guestRoute);
  const guestAccess = guestRoute ? getGuestRecovery() : null;
  const guestMode = Boolean(guestAccess && String(guestAccess.orderId) === String(id));
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);


  useEffect(() => {
    const request = guestMode
      ? getGuestOrderStatus(guestAccess.orderId, guestAccess.token)
      : isGuestRoute ? Promise.reject(new Error('Guest access unavailable')) : getOrderDetail(id);
    request
      .then(data => setOrder(data))
      .catch((error) => {
        setOrder(null);
        if (guestMode && [400, 401, 403, 404].includes(error.response?.status)) {
          clearGuestRecovery();
        }
      })
      .finally(() => setLoading(false));
  }, [id, guestMode, guestAccess?.token, guestAccess?.orderId, isGuestRoute]);

  const [productIds, setProductIds] = useState({});       // name -> id (for reviews)
  const [productImages, setProductImages] = useState({});   // name -> image url

  // find each product's ID and image from its name
  useEffect(() => {
    if (!order?.items?.length) return undefined;
    let active = true;
    const names = [...new Set(order.items.map((item) => item.product_name))];

    Promise.all(
      names.map(async (name) => {
        try {
          const res = await getProducts({ search: name, page_size: 100 });
          const matches = (res.results || res || []).filter((p) => p.name === name);
          return [name, {
            id: matches.length === 1 ? matches[0].id : null,
            image: pickImage(matches[0]),
          }];
        } catch {
          return [name, { id: null, image: null }];
        }
      }),
    ).then((entries) => {
      if (!active) return;
      setProductIds(Object.fromEntries(entries.map(([n, v]) => [n, v.id])));
      setProductImages(Object.fromEntries(entries.map(([n, v]) => [n, v.image])));
    });

    return () => { active = false; };
  }, [order]);

  if (loading) return <Spinner />;

  if (!order) return (
    <div className={styles['not-found']}>
      <h2>Order not found</h2>
      <Link to={isGuestRoute ? '/track-order' : '/account/orders'} className={`btn-primary ${styles['not-found-btn']}`}>{isGuestRoute ? 'Track another order' : 'Back to Orders'}</Link>
    </div>
  );

  const statusIdx = TIMELINE.indexOf(order.status);
  const canCancel = ['PENDING', 'CONFIRMED', 'PACKED'].includes(order.status);
  
  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      const updated = await cancelOrder(order.id);
      setOrder(updated);
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to cancel order');
    } finally {
      setCancelling(false);
    }
  };
  const handleReturn = () => {
    // Implement return order logic here
    // toast('Return order functionality is not implemented yet.');
    setShowReturnModal(true);
  }

  return (
    <div className={styles.page}>
      <div className={styles['top-bar']}>
        <div className={styles['heading']}>
          <nav className="breadcrumb" style={{ padding: '0 0 8px' }}>{guestMode ? <><Link to="/track-order">Track Order</Link><span className="sep">›</span></> : <><Link to="/account">Account</Link><span className="sep">›</span><Link to="/account/orders">Orders</Link><span className="sep">›</span></>}<span className="current">#{order.order_number}</span></nav>
          <h2>Order Details</h2>
          <p className={styles['sub-date']}>Placed on {new Date(order.created_at).toLocaleDateString()}</p>
        </div>
        <div className={styles.actions}>
          <InvoiceDownloadButton order={order} guestToken={guestMode ? guestAccess.token : undefined} />
          {guestMode && <button className={`btn-secondary ${styles['action-btn']}`} onClick={() => { clearGuestRecovery(); navigate('/track-order'); }}>Exit guest order</button>}
          {!guestMode && canCancel && (
            <button className={`btn-secondary ${styles['action-btn']}`} onClick={handleCancel} disabled={cancelling}>
              {cancelling ? 'Cancelling...' : '✕ Cancel Order'}
            </button>
          )}
          {!guestMode && order.status === 'DELIVERED' && (
            <button className={`btn-secondary ${styles['action-btn']}`} onClick={handleReturn}>
              {' Return Order'}
            </button>
          )}
        </div>
      </div>
      <div className={styles.grid}>
        <div className={styles['main-column']}>
          {/* Items */}
          <div className={styles.card}>
            <h3>Items Purchased ({order.items?.length || 0})</h3>
            {order.items?.map((item, i) => (
  <div key={i}>
    <div className={`${styles['item-row']} ${productImages[item.product_name] ? styles['has-image'] : ''}`}>
      {productImages[item.product_name] && (
        <img
          src={productImages[item.product_name]}
          alt={item.product_name}
          className={styles['item-img']}
          loading="lazy"
        />
      )}
      <div className={styles['item-info']}>
        <p>{item.product_name}</p>
        <span className={styles['item-meta']}>Color: {item.color} • Size: {item.size}</span>
        <span className={styles['item-meta']}>Qty: {item.quantity}</span>
      </div>
      <span className={styles['item-price']}>₹{parseFloat(item.subtotal).toLocaleString()}</span>
    </div>

        {/* one review box per product, even if ordered in two sizes */}
    {!guestMode &&
      order.status === 'DELIVERED' &&
      productIds[item.product_name] &&
      order.items.findIndex((x) => x.product_name === item.product_name) === i && (
        <OrderItemReview productId={productIds[item.product_name]} />
      )}
  </div>
))}
          </div>
          {/* Shipping & Payment */}
          <div className={styles['info-grid']}>
            <div className={styles['info-card']}>
              <h3>🚚 Shipping Address</h3>
              <p>
                {order.full_name}<br />
                {order.house_name}{order.street ? `, ${order.street}` : ''}<br />
                {order.city}, {order.district}<br />
                {order.state} — {order.pincode}
              </p>
            </div>
            <div className={styles['info-card']}>
              <h3>💳 Payment</h3>
              <p>Status: {order.payment_status}</p>
            </div>
          </div>
        </div>
        {!guestMode && <Return
          isOpen={showReturnModal}
          onClose={() => setShowReturnModal(false)}
          orderNumber={order.order_number}
        />}
        {/* Right Panel */}
        <div className={styles.sidebar}>
          {/* Order Status */}
          {order.status !== 'CANCELLED' && (
            <div className={styles['sidebar-card']}>
              <div className={styles['status-header']}>
                <h3>Order Status</h3>
                <span className={`badge ${order.status === 'DELIVERED' ? 'badge-green' : order.status === 'SHIPPED' ? 'badge-orange' : 'badge-blue'}`}>{order.status}</span>
              </div>
              <div className={styles['order-timeline']}>
                {TIMELINE.map((step, i) => (
                  <div key={step} className={`${styles['timeline-step']} ${i <= statusIdx ? styles.done : ''}`}>
                    <div className={styles['timeline-dot']} />
                    <div className={styles['timeline-content']}><strong>{TIMELINE_LABELS[step]}</strong>{i <= statusIdx && <p className={styles['timeline-completed']}>Completed</p>}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {order.status === 'CANCELLED' && (
            <div className={styles['cancelled-card']}>
              <p style={{ fontSize: '1.5rem', marginBottom: '8px' }}>❌</p>
              <h3>Order Cancelled</h3>
            </div>
          )}
          {/* Summary */}
          <div className={styles['summary-card']}>
            <h3>Order Summary</h3>
            <div className={styles['summary-row']}><span>Subtotal</span><span>₹{parseFloat(order.subtotal).toLocaleString()}</span></div>
            <div className={styles['summary-row']}><span>Shipping</span><span>₹{parseFloat(order.shipping_charge).toLocaleString()}</span></div>
            {order.coupon_name && <div className={styles['summary-row']}><span>Coupon Applied: {order.coupon_name}</span><span>{order.coupon_discount_percentage}%</span></div>}
            {parseFloat(order.discount) > 0 && (
              <div className={styles['summary-row']}><span>Discount{order.coupon_discount_percentage ? ` (${order.coupon_discount_percentage}%)` : ''}</span><span style={{ color: 'var(--success)' }}>-₹{parseFloat(order.discount).toLocaleString()}</span></div>
            )}
            <div className={styles['summary-total']}><span>Total Paid</span><span>₹{parseFloat(order.total_amount).toLocaleString()}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
