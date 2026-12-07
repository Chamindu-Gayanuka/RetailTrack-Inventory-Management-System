import {useEffect, useMemo, useState} from 'react';
import {
    ArrowLeft,
    Banknote,
    Check,
    ChevronRight,
    CircleDollarSign,
    Clock3,
    Download,
    Grid2X2,
    LayoutGrid,
    List,
    Minus,
    Plus,
    Printer,
    ReceiptText,
    Search,
    ShoppingCart,
    Trash2,
    UserRound,
    WalletCards,
    X,
} from 'lucide-react';
import {useStore} from '../store-context.js';
import {downloadCsv} from '../utils/downloadCsv.js';
import {currency, dateLabel, number} from '../data.js';
import {EmptyState, Field, Modal, PageHeader, Pagination, StatCard, StatusBadge} from '../components/UI.jsx';
import ProductImage from '../components/ProductImage.jsx';
import PosReceipt from '../components/PosReceipt.jsx';
import {downloadReceiptPdf, downloadReportPdf} from '../utils/pdf.js';
import {printPosReceipt} from '../utils/printReceipt.js';
import {getNetSaleTotal} from '../utils/sales.js';
import {isReceiptFormat, receiptFormats} from '../utils/receiptFormats.js';
import useUrlPagination from '../utils/useUrlPagination.js';
import PrettySelect from '../components/PrettySelect.jsx';
import PeriodFilter from '../components/PeriodFilter.jsx';
import {createPeriodState, getPeriodRange, isDateInPeriod} from '../utils/periods.js';

/** @param {{ sale?: import('../types.js').Sale, onClose: () => void }} props */
function SaleDetail({sale, onClose}) {
    const {completeSale, cancelSale, session, settings, notify} = useStore();
    const [receiptFormat, setReceiptFormat] = useState(() => {
        try {
            const saved = localStorage.getItem('retailtrack-receipt-format') || '80mm';
            return isReceiptFormat(saved) ? saved : '80mm';
        } catch {
            return '80mm';
        }
    });
    useEffect(() => {
        try {
            localStorage.setItem('retailtrack-receipt-format', receiptFormat);
        } catch { /* Keep the selected format for this receipt. */
        }
    }, [receiptFormat]);
    if (!sale) return null;
    const selectedFormat = receiptFormats.find((format) => format.id === receiptFormat) || receiptFormats[0];
    const print = () => {
        if (!printPosReceipt(sale, receiptFormat)) notify('Allow pop-ups in your browser to print this receipt.', 'error');
    };
    const downloadPdf = () => {
        downloadReceiptPdf(sale, settings, receiptFormat);
        notify(`${sale.id} downloaded as ${selectedFormat.label} PDF.`);
    };
    return (
        <Modal open={Boolean(sale)} onClose={onClose} title={`Receipt ${sale.id}`}
               subtitle={`Recorded on ${dateLabel(sale.createdAt, true)}`} size="large" footer={<>
            <button className="button button-secondary" onClick={print}><Printer size={16}/>Print {selectedFormat.label}
            </button>
            <button className="button button-secondary" onClick={downloadPdf}><Download size={16}/>PDF</button>
            {sale.status === 'Pending' && session.role !== 'Inventory Staff' && <>
                <button className="button button-danger-outline" onClick={() => cancelSale(sale.id)}>Cancel Order
                </button>
                <button className="button button-primary" onClick={() => completeSale(sale.id)}><Check size={16}/>Complete
                    Pending Sale
                </button>
            </>}
            <button className="button button-secondary" onClick={onClose}>Done</button>
        </>}>
            <div className="receipt-format-toolbar">
                <div><strong>Receipt paper size</strong><span>Preview, printing and PDF use the selected format.</span>
                </div>
                <div className="receipt-format-options" role="group"
                     aria-label="Receipt paper size">{receiptFormats.map((format) => <button key={format.id}
                                                                                             className={receiptFormat === format.id ? 'active' : ''}
                                                                                             onClick={() => setReceiptFormat(format.id)}
                                                                                             aria-label={`${format.label} paper size`}
                                                                                             aria-pressed={receiptFormat === format.id}
                                                                                             title={format.description}>{format.label}</button>)}</div>
            </div>
            <PosReceipt sale={sale} settings={settings} format={receiptFormat}/>
            {sale.returnStatus && <div
                className="info-callout receipt-return-note">{sale.returnStatus}: {currency(sale.refundedTotal || 0)} refunded
                through customer returns.</div>}
        </Modal>
    );
}

/** @param {{ navigate: (path: string, options?: { replace?: boolean }) => void, viewId?: string }} props */
export default function Sales({navigate, viewId}) {
    const {sales, notify, session, settings} = useStore();
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('all');
    const [period, setPeriod] = useState(() => createPeriodState('all'));
    const [selectedId, setSelectedId] = useState(viewId || null);
    const periodRange = getPeriodRange(period);
    const periodSales = useMemo(() => sales.filter((sale) => isDateInPeriod(sale.createdAt, period)), [sales, period]);
    const pageSize = 8;
    useEffect(() => {
        setSelectedId(viewId || null);
    }, [viewId]);

    const filtered = useMemo(() => periodSales.filter((sale) => {
        const term = search.trim().toLowerCase();
        const matchesSearch = !term || `${sale.id} ${sale.customer}`.toLowerCase().includes(term);
        const matchesStatus = status === 'all' || sale.status === status;
        return matchesSearch && matchesStatus;
    }), [periodSales, search, status]);
    const pendingSales = filtered.filter((sale) => sale.status === 'Pending');
    const currentSales = filtered.filter((sale) => sale.status !== 'Pending');
    const pageCount = Math.max(1, Math.ceil(currentSales.length / pageSize));
    const [page, setPage] = useUrlPagination(navigate, pageCount, JSON.stringify([search, status, period]));
    const visible = currentSales.slice((page - 1) * pageSize, page * pageSize);
    const selected = sales.find((sale) => sale.id === selectedId);
    const completed = periodSales.filter((sale) => sale.status === 'Completed');
    const periodRevenue = completed.reduce((sum, sale) => sum + getNetSaleTotal(sale), 0);
    const totalRevenue = periodRevenue;

    const exportSales = () => {
        downloadCsv('retailtrack-sales.csv', [['Period', periodRange.label], [], ['Sale ID', 'Customer', 'Date', 'Items', 'Payment', 'Status', 'Total (LKR)', 'Returned (LKR)', 'Net Total (LKR)'], ...filtered.map((sale) => [sale.id, sale.customer, dateLabel(sale.createdAt, true), sale.items.reduce((sum, item) => sum + item.qty, 0), sale.payment, sale.status, sale.total, sale.refundedTotal || 0, getNetSaleTotal(sale)])]);
        notify('Sales report exported as CSV.');
    };
    const exportSalesPdf = () => {
        downloadReportPdf({
            filename: 'retailtrack-sales.pdf',
            title: 'Sales Report',
            settings,
            subtitle: periodRange.label,
            summary: [['Net revenue', currency(periodRevenue)], ['Transactions', filtered.length]],
            head: ['Sale ID', 'Customer', 'Date', 'Payment', 'Status', 'Total', 'Returned', 'Net'],
            body: filtered.map((sale) => [sale.id, sale.customer, dateLabel(sale.createdAt, true), sale.payment, sale.status, currency(sale.total), currency(sale.refundedTotal || 0), currency(getNetSaleTotal(sale))])
        });
        notify('Sales report exported as PDF.');
    };

    return (
        <div>
            <PageHeader title="Sales" description="Record customer sales and review every transaction from one place."
                        actions={session.role === 'Inventory Staff' ?
                            <span className="role-view-label">Read-only sales information</span> : <>
                                <button className="button button-secondary" onClick={exportSales}><Download size={16}/>CSV
                                </button>
                                <button className="button button-secondary" onClick={exportSalesPdf}><Download
                                    size={16}/>PDF
                                </button>
                                <button className="button button-primary" onClick={() => navigate('sales/new')}><Plus
                                    size={17}/>New Sale
                                </button>
                            </>}/>
            <section className="stats-grid compact-stats sales-stats">
                <StatCard icon={Banknote}
                          label={period.mode === 'daily' ? 'Today’s Revenue' : `${periodRange.shortLabel} Revenue`}
                          value={currency(periodRevenue)} note={`${completed.length} completed sales`} tone="green"/>
                <StatCard icon={ReceiptText} label="Total Transactions" value={periodSales.length}
                          note={periodRange.label} tone="blue"/>
                <StatCard icon={CircleDollarSign} label="Average Sale"
                          value={currency(completed.length ? totalRevenue / completed.length : 0)}
                          note="Across completed orders" tone="indigo"/>
                <StatCard icon={Clock3} label="Pending Orders"
                          value={periodSales.filter((sale) => sale.status === 'Pending').length}
                          note="Awaiting completion" tone="amber"/>
            </section>
            <div className="filter-bar">
                <div className="filter-search"><Search size={18}/><input value={search}
                                                                         onChange={(event) => setSearch(event.target.value)}
                                                                         placeholder="Search sale ID or customer"/>
                </div>
                <PeriodFilter value={period} onChange={setPeriod} label="Sales period"/><PrettySelect value={status}
                                                                                                      onChange={(event) => setStatus(event.target.value)}>
                <option value="all">All Statuses</option>
                <option>Completed</option>
                <option>Pending</option>
                <option>Cancelled</option>
            </PrettySelect><span className="filter-spacer"/><span
                className="filter-note">{currency(filtered.filter((sale) => sale.status === 'Completed').reduce((sum, sale) => sum + getNetSaleTotal(sale), 0))} in filtered sales</span>
            </div>
            {pendingSales.length > 0 && <section className="card table-card pending-sales-card">
                <div className="table-card-top">
                    <div><Clock3 size={17}/><strong>Pending sales</strong></div>
                    <span>{pendingSales.length} awaiting completion</span></div>
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                        <tr>
                            <th>Sale ID</th>
                            <th>Customer</th>
                            <th>Sold by</th>
                            <th>Items</th>
                            <th>Payment</th>
                            <th>Date</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th/>
                        </tr>
                        </thead>
                        <tbody>{pendingSales.map((sale) => <tr key={sale.id} className="clickable-row"
                                                               onClick={() => setSelectedId(sale.id)}>
                            <td data-label="Sale ID">
                                <button className="table-link">{sale.id}</button>
                            </td>
                            <td data-label="Customer" data-wide="true">
                                <div className="customer-cell">
                                    <span>{sale.customer.slice(0, 1)}</span><strong>{sale.customer}</strong></div>
                            </td>
                            <td data-label="Sold by" className="muted">{sale.cashier || 'Unknown'}</td>
                            <td data-label="Items"
                                className="muted">{sale.items.reduce((sum, item) => sum + item.qty, 0)} units
                            </td>
                            <td data-label="Payment" className="muted">{sale.payment}</td>
                            <td data-label="Date" className="muted">{dateLabel(sale.createdAt, true)}</td>
                            <td data-label="Amount"><strong>{currency(getNetSaleTotal(sale))}</strong></td>
                            <td data-label="Status"><StatusBadge status={sale.status}/></td>
                            <td data-label="View"><ChevronRight size={16} className="muted"/></td>
                        </tr>)}</tbody>
                    </table>
                </div>
            </section>}
            <section className="card table-card">
                {visible.length ? <div className="table-wrap">
                        <table className="data-table">
                            <thead>
                            <tr>
                                <th>Sale ID</th>
                                <th>Customer</th>
                                <th>Sold by</th>
                                <th>Items</th>
                                <th>Payment</th>
                                <th>Date</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th/>
                            </tr>
                            </thead>
                            <tbody>
                            {visible.map((sale) => <tr key={sale.id} className="clickable-row"
                                                       onClick={() => setSelectedId(sale.id)}>
                                <td data-label="Sale ID">
                                    <button className="table-link">{sale.id}</button>
                                </td>
                                <td data-label="Customer" data-wide="true">
                                    <div className="customer-cell">
                                        <span>{sale.customer.slice(0, 1)}</span><strong>{sale.customer}</strong></div>
                                </td>
                                <td data-label="Sold by" className="muted">{sale.cashier || 'Unknown'}</td>
                                <td data-label="Items"
                                    className="muted">{sale.items.reduce((sum, item) => sum + item.qty, 0)} units
                                </td>
                                <td data-label="Payment" className="muted">{sale.payment}</td>
                                <td data-label="Date" className="muted">{dateLabel(sale.createdAt, true)}</td>
                                <td data-label="Amount">
                                    <strong>{currency(getNetSaleTotal(sale))}</strong>{Number(sale.refundedTotal || 0) > 0 &&
                                    <small
                                        className="returned-amount">Returned {currency(Number(sale.refundedTotal || 0))}</small>}
                                </td>
                                <td data-label="Status"><StatusBadge status={sale.status}/>{sale.returnStatus &&
                                    <small className="return-status-text">{sale.returnStatus}</small>}</td>
                                <td data-label="View"><ChevronRight size={16} className="muted"/></td>
                            </tr>)}
                            </tbody>
                        </table>
                    </div> :
                    <EmptyState title={pendingSales.length ? 'No current sales found' : 'No sales found'}
                                description="Try a different filter or record your first sale."
                                action={session.role !== 'Inventory Staff' ?
                                    <button className="button button-primary" onClick={() => navigate('sales/new')}>New
                                        Sale</button> : null} icon={ReceiptText}/>}
                <Pagination page={page} pageCount={pageCount} onPageChange={setPage} total={currentSales.length}
                            pageSize={pageSize}/>
            </section>
            <SaleDetail sale={selected} onClose={() => {
                setSelectedId(null);
                if (viewId) navigate('sales', {replace: true});
            }}/>
        </div>
    );
}

/** @param {{ navigate: (path: string) => void }} props */
function NewSale({navigate}) {
    const {products, categories, sales, createSale} = useStore();
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('all');
    const [cart, setCart] = useState(/** @type {Array<{ productId: string, qty: number }>} */ ([]));
    const [customer, setCustomer] = useState('');
    const [payment, setPayment] = useState('Cash');
    const [error, setError] = useState('');
    const [viewMode, setViewMode] = useState(() => {
        try {
            const saved = localStorage.getItem('retailtrack-sales-product-view') || '';
            return ['grid', 'list', 'tiles'].includes(saved || '') ? saved : 'list';
        } catch {
            return 'list';
        }
    });
    useEffect(() => {
        try {
            localStorage.setItem('retailtrack-sales-product-view', viewMode);
        } catch { /* Keep the selected layout for this page. */
        }
    }, [viewMode]);

    const availableProducts = useMemo(() => products.filter((product) => {
        const term = search.trim().toLowerCase();
        return product.active && (!term || `${product.name} ${product.sku}`.toLowerCase().includes(term)) && (category === 'all' || product.categoryId === category);
    }), [products, search, category]);

    const getProduct = (/** @type {string} */ id) => products.find((product) => product.id === id);
    const cartRows = cart.flatMap((item) => {
        const product = getProduct(item.productId);
        return product ? [{...item, product}] : [];
    });
    const total = cartRows.reduce((sum, item) => sum + item.qty * item.product.price, 0);
    const totalUnits = cart.reduce((sum, item) => sum + item.qty, 0);
    const customerSuggestions = useMemo(() => [...new Set(sales.map((sale) => sale.customer).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [sales]);
    const matchingCustomers = useMemo(() => {
        const term = customer.trim().toLowerCase();
        return term.length >= 1 ? customerSuggestions.filter((name) => name.toLowerCase().includes(term)).slice(0, 8) : [];
    }, [customer, customerSuggestions]);

    const add = (/** @type {import('../types.js').Product} */ product) => {
        setError('');
        if (product.stock <= 0) {
            setError(`${product.name} is out of stock.`);
            return;
        }
        const existing = cart.find((item) => item.productId === product.id);
        if (existing && existing.qty >= product.stock) {
            setError(`Only ${product.stock} units of ${product.name} are available.`);
            return;
        }
        setCart((current) => existing ? current.map((item) => item.productId === product.id ? {
            ...item,
            qty: item.qty + 1
        } : item) : [...current, {productId: product.id, qty: 1}]);
    };
    const updateQuantity = (/** @type {string} */ productId, /** @type {string | number} */ quantity) => {
        const product = getProduct(productId);
        if (!product) {
            setCart((current) => current.filter((item) => item.productId !== productId));
            return;
        }
        const qty = Number(quantity);
        if (qty > product.stock) {
            setError(`Only ${product.stock} units of ${product.name} are available.`);
            return;
        }
        setError('');
        if (qty <= 0) setCart((current) => current.filter((item) => item.productId !== productId));
        else setCart((current) => current.map((item) => item.productId === productId ? {...item, qty} : item));
    };
    const complete = async (/** @type {string} */ status = 'Completed') => {
        if (!cart.length) {
            setError('Add at least one product before completing the sale.');
            return;
        }
        const sale = await createSale({customer, items: cart, payment, status});
        if (sale) navigate(`sales/view/${sale.id}`);
    };

    return (
        <div className="new-sale-page">
            <PageHeader breadcrumb={<>
                <button onClick={() => navigate('sales')}>Sales</button>
                <ChevronRight size={13}/><span>New Sale</span></>} title="New Sale"
                        description="Search products, build the order and update stock in one step."
                        actions={<button className="button button-secondary" onClick={() => navigate('sales')}>
                            <ArrowLeft size={16}/>Back to sales</button>}/>
            <div className="sale-builder-grid">
                <section className="card product-picker-card">
                    <div className="sale-picker-heading">
                        <div><h2>Select Products</h2><p>Choose from active products with available stock.</p></div>
                        <div className="sale-picker-tools"><span>{availableProducts.length} products</span>
                            <div className="product-view-toggle" role="group" aria-label="Product display layout">
                                <button className={viewMode === 'grid' ? 'active' : ''}
                                        onClick={() => setViewMode('grid')} aria-label="Grid view"
                                        aria-pressed={viewMode === 'grid'} title="Grid view"><Grid2X2 size={16}/>
                                </button>
                                <button className={viewMode === 'list' ? 'active' : ''}
                                        onClick={() => setViewMode('list')} aria-label="List view"
                                        aria-pressed={viewMode === 'list'} title="List view"><List size={17}/></button>
                                <button className={viewMode === 'tiles' ? 'active' : ''}
                                        onClick={() => setViewMode('tiles')} aria-label="Tile view"
                                        aria-pressed={viewMode === 'tiles'} title="Tile view"><LayoutGrid size={16}/>
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="sale-product-search"><Search size={19}/><input value={search}
                                                                                   onChange={(event) => setSearch(event.target.value)}
                                                                                   placeholder="Search by product name or SKU…"
                                                                                   autoFocus/>{search &&
                        <button type="button" className="sale-search-clear"
                                onClick={() => setSearch('')} aria-label="Clear product search" title="Clear search"><X
                            size={17}/></button>}</div>
                    <div className="category-chips">
                        <button className={category === 'all' ? 'active' : ''} onClick={() => setCategory('all')}>All
                            products
                        </button>
                        {categories.map((item) => <button key={item.id} className={category === item.id ? 'active' : ''}
                                                          onClick={() => setCategory(item.id)}>{item.name}</button>)}
                    </div>
                    <div className={`sale-product-list view-${viewMode}`}>
                        {availableProducts.map((product) => {
                            const inCart = cart.find((item) => item.productId === product.id)?.qty || 0;
                            return <button className={`sale-product-row ${product.stock === 0 ? 'out-of-stock' : ''}`}
                                           key={product.id} onClick={() => add(product)} disabled={product.stock === 0}>
                                <ProductImage product={product} size={viewMode === 'tiles' ? 'medium' : 'small'}/>
                                <span
                                    className="sale-product-copy"><strong>{product.name}</strong><small>{product.sku} · {categories.find((item) => item.id === product.categoryId)?.name}</small></span>
                                <span
                                    className="sale-product-stock"><strong>{product.stock} in stock</strong><small>{currency(product.price)}{inCart ? ` - ${inCart} in cart` : ''}</small></span>
                                <span className="sale-product-add">{inCart ? <span>{inCart}</span> :
                                    <Plus size={17}/>}</span>
                            </button>;
                        })}
                        {!availableProducts.length && <EmptyState title="No products found"
                                                                  description="Try another product name, SKU or category."/>}
                    </div>
                </section>

                <aside className="card sale-cart-card">
                    <div className="sale-cart-heading">
                        <div><span className="cart-heading-icon"><ShoppingCart size={20}/></span>
                            <div><h2>Current Sale</h2><p>{totalUnits} units selected</p></div>
                        </div>
                        {cart.length > 0 &&
                            <button className="text-button text-danger" onClick={() => setCart([])}>Clear</button>}
                    </div>
                    <Field label="Customer name">
                        <div className="input-with-icon customer-input-wrap"><UserRound size={17}/><input
                            value={customer}
                            onChange={(event) => setCustomer(event.target.value)}
                            placeholder="Walk-in Customer"
                            autoComplete="off"/>
                            {matchingCustomers.length > 0 && <div className="customer-suggestions" role="listbox"
                                                                  aria-label="Previous customers">{matchingCustomers.map((name) =>
                                <button type="button" key={name}
                                        onMouseDown={(event) => event.preventDefault()}
                                        onClick={() => setCustomer(name)}>{name}</button>)}</div>}
                        </div>
                    </Field>
                    <div className="cart-lines">
                        {cartRows.length ? cartRows.map(({product, qty}) => <div className="cart-line" key={product.id}>
                            <div className="cart-line-top"><ProductImage product={product} size="small"/>
                                <div><strong>{product.name}</strong><span>{currency(product.price)} each</span></div>
                                <button className="icon-button small" onClick={() => updateQuantity(product.id, 0)}
                                        aria-label={`Remove ${product.name}`}><Trash2 size={15}/></button>
                            </div>
                            <div className="cart-line-bottom">
                                <div className="quantity-stepper">
                                    <button onClick={() => updateQuantity(product.id, qty - 1)}><Minus size={14}/>
                                    </button>
                                    <input type="number" min="1" max={product.stock} value={qty}
                                           onChange={(event) => updateQuantity(product.id, event.target.value)}
                                           aria-label={`Quantity of ${product.name}`}/>
                                    <button onClick={() => updateQuantity(product.id, qty + 1)}><Plus size={14}/>
                                    </button>
                                </div>
                                <strong>{currency(product.price * qty)}</strong></div>
                        </div>) : <div className="cart-empty"><span><ShoppingCart size={27}/></span><h3>Your sale is
                            empty</h3><p>Select products from the list to start building this order.</p></div>}
                    </div>
                    {error && <div className="sale-error">{error}</div>}
                    <div className="payment-section"><label>Payment method</label>
                        <div className="payment-options">{['Cash', 'Card', 'Other'].map((method) => <button key={method}
                                                                                                            className={payment === method ? 'active' : ''}
                                                                                                            onClick={() => setPayment(method)}>{method === 'Cash' ?
                            <Banknote size={17}/> : <WalletCards size={17}/>}{method}{payment === method &&
                            <Check size={13}/>}</button>)}</div>
                    </div>
                    <div className="sale-summary">
                        <div><span>Subtotal</span><strong>{currency(total)}</strong></div>
                        <div><span>Tax</span><span>Not applied</span></div>
                        <div className="sale-total"><span>Total</span><strong>{currency(total)}</strong></div>
                    </div>
                    <button className="button button-primary complete-sale-button" onClick={() => complete('Completed')}
                            disabled={!cart.length}><Check size={18}/>Complete Sale · {currency(total)}</button>
                    <button className="button button-secondary save-pending-button" onClick={() => complete('Pending')}
                            disabled={!cart.length}>Save as Pending
                    </button>
                    <p className="sale-stock-note">Completed sales update inventory immediately. Pending sales do not
                        change stock.</p>
                </aside>
            </div>
        </div>
    );
}

export {NewSale};