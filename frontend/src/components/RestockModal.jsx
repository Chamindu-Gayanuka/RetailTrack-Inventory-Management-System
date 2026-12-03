import {useEffect, useMemo, useState} from 'react';
import {PackagePlus} from 'lucide-react';
import {useStore} from '../store-context.js';
import {Field, Modal} from './UI.jsx';
import {ProductCell} from './ProductImage.jsx';
import PrettySelect from './PrettySelect.jsx';

/** @param {{ open: boolean, onClose: () => void, product?: import('../types.js').Product | null | undefined }} props */
export default function RestockModal({open, onClose, product = null}) {
    const {products, restock} = useStore();
    const [productId, setProductId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [note, setNote] = useState('Supplier delivery');
    const [error, setError] = useState('');

    useEffect(() => {
        if (open) {
            setProductId(product?.id || '');
            setQuantity('');
            setNote('Supplier delivery');
            setError('');
        }
    }, [open, product]);

    const selected = useMemo(() => products.find((item) => item.id === productId), [productId, products]);
    const submit = async (/** @type {import('react').FormEvent<HTMLFormElement>} */ event) => {
        event.preventDefault();
        if (!selected) {
            setError('Select a product to restock.');
            return;
        }
        if (!Number(quantity) || Number(quantity) <= 0) {
            setError('Enter a quantity greater than zero.');
            return;
        }
        if (await restock(productId, Number(quantity), note)) onClose();
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Add stock"
            subtitle="Record an inbound stock movement and update available quantity."
            footer={<>
                <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" form="restock-form" className="button button-primary"><PackagePlus size={17}/>Add
                    stock
                </button>
            </>}
        >
            <form id="restock-form" onSubmit={submit} className="form-stack">
                <Field label="Product" required error={error && !selected ? error : ''}>
                    <PrettySelect value={productId} onChange={(event) => {
                        setProductId(event.target.value);
                        setError('');
                    }} disabled={Boolean(product)}>
                        <option value="">Select a product</option>
                        {products.filter((item) => item.active).map((item) => <option value={item.id}
                                                                                      key={item.id}>{item.name} · {item.sku}</option>)}
                    </PrettySelect>
                </Field>
                {selected && <ProductCell product={selected} size="medium" className="restock-product-summary"/>}
                {selected && (
                    <div className="stock-equation">
                        <div><span>Current stock</span><strong>{selected.stock}</strong></div>
                        <span>+</span>
                        <div><span>Adding</span><strong>{Number(quantity) || 0}</strong></div>
                        <span>=</span>
                        <div className="stock-result">
                            <span>New stock</span><strong>{Number(selected.stock) + (Number(quantity) || 0)}</strong>
                        </div>
                    </div>
                )}
                <div className="form-grid two-columns">
                    <Field label="Quantity to add" required error={error && selected ? error : ''}>
                        <input type="number" min="1" step="1" value={quantity} onChange={(event) => {
                            setQuantity(event.target.value);
                            setError('');
                        }} placeholder="e.g. 50" autoFocus={Boolean(product)}/>
                    </Field>
                    <Field label="Reference">
                        <PrettySelect value={note} onChange={(event) => setNote(event.target.value)}>
                            <option>Supplier delivery</option>
                            <option>Purchase order</option>
                            <option>Stock correction</option>
                            <option>Customer return</option>
                            <option>Manual stock addition</option>
                        </PrettySelect>
                    </Field>
                </div>
                <div className="info-callout">This movement will appear in Inventory → Movement History with the current
                    user and timestamp.
                </div>
            </form>
        </Modal>
    );
}

/** @param {{ open: boolean, onClose: () => void, product?: import('../types.js').Product | null | undefined }} props */
export function StockAdjustmentModal({open, onClose, product = null}) {
    const {products, adjustStock} = useStore();
    const [productId, setProductId] = useState('');
    const [change, setChange] = useState('');
    const [reason, setReason] = useState('');
    const [error, setError] = useState('');
    useEffect(() => {
        if (open) {
            setProductId(product?.id || '');
            setChange('');
            setReason('');
            setError('');
        }
    }, [open, product]);
    const selected = useMemo(() => products.find((item) => item.id === productId), [productId, products]);
    const submit = async (event) => {
        event.preventDefault();
        if (!selected) return setError('Select a product.');
        if (!Number(change) || Number(change) === 0) return setError('Enter a non-zero adjustment.');
        if (Number(selected.stock) + Number(change) < 0) return setError('Adjustment cannot make stock negative.');
        if (reason.trim().length < 3) return setError('Give a short reason for the adjustment.');
        if (await adjustStock(productId, Number(change), reason.trim())) onClose();
    };
    return <Modal open={open} onClose={onClose} title="Adjust stock"
                  subtitle="Record a controlled stock correction with an audit reason."
                  footer={<>
                      <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
                      <button type="submit" form="adjust-stock-form" className="button button-primary">Save adjustment
                      </button>
                  </>}>
        <form id="adjust-stock-form" className="form-stack" onSubmit={submit}>
            <Field label="Product" required error={error && !selected ? error : ''}><PrettySelect value={productId}
                                                                                                  onChange={(event) => {
                                                                                                      setProductId(event.target.value);
                                                                                                      setError('');
                                                                                                  }}
                                                                                                  disabled={Boolean(product)}>
                <option value="">Select a product</option>
                {products.filter((item) => item.active).map((item) => <option value={item.id}
                                                                              key={item.id}>{item.name} · {item.sku}</option>)}
            </PrettySelect></Field>
            {selected && <div className="info-callout">Current stock: <strong>{selected.stock}</strong> · New
                stock: <strong>{Number(selected.stock) + (Number(change) || 0)}</strong></div>}
            <Field label="Change in units" required error={error && selected ? error : ''}><input type="number" step="1"
                                                                                                  value={change}
                                                                                                  onChange={(event) => {
                                                                                                      setChange(event.target.value);
                                                                                                      setError('');
                                                                                                  }}
                                                                                                  placeholder="e.g. -2 or 5"/></Field>
            <Field label="Reason" required><textarea value={reason} onChange={(event) => {
                setReason(event.target.value);
                setError('');
            }} maxLength="300" placeholder="Explain why the physical count differs." rows="3"/></Field>
        </form>
    </Modal>;
}