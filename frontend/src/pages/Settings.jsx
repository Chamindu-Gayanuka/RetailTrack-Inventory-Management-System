import {useEffect, useRef, useState} from 'react';
import {
    Bell,
    Building2,
    Camera,
    Check,
    ChevronRight,
    Database,
    Download,
    KeyRound,
    LockKeyhole,
    Mail,
    MapPin,
    Phone,
    Save,
    ShieldCheck,
    Store,
    Trash2,
    Upload,
    UserRound,
} from 'lucide-react';
import {useStore} from '../store-context.js';
import {rolePermissions} from '../data.js';
import {Avatar, Field, Modal, PageHeader, Toggle} from '../components/UI.jsx';
import PrettySelect from '../components/PrettySelect.jsx';
import EmailVerification from '../components/EmailVerification.jsx';
import {readBackupFile} from '../utils/backup.js';
import {downloadFile} from '../api/client.js';
import {downloadBusinessPdf} from '../utils/pdf.js';

export default function Settings() {
    const {
        settings,
        updateSettings,
        products,
        categories,
        sales,
        returns,
        purchaseOrders,
        users,
        transactions,
        profile,
        importBackup,
        notify
    } = useStore();
    const [tab, setTab] = useState('store');
    const [form, setForm] = useState(settings);
    const [formDirty, setFormDirty] = useState(false);
    const [importCandidate, setImportCandidate] = useState(/** @type {any} */ (null));
    const [importError, setImportError] = useState('');
    const backupFileRef = useRef(/** @type {HTMLInputElement | null} */ (null));
    useEffect(() => {
        if (!formDirty) setForm(settings);
    }, [settings, formDirty]);
    const set = (/** @type {keyof import('../types.js').StoreSettings} */ key, /** @type {string | boolean} */ value) => {
        setFormDirty(true);
        setForm((current) => /** @type {import('../types.js').StoreSettings} */ ({...current, [key]: value}));
    };
    const saveSettings = async () => {
        const saved = await updateSettings(form);
        if (saved) setFormDirty(false);
        return saved;
    };

    const backupData = {settings, profile, products, categories, sales, returns, purchaseOrders, users, transactions};
    const downloadDataExport = async () => {
        try {
            await downloadFile('/backup/export', `retailtrack-backup-${new Date().toISOString().slice(0, 10)}.json`);
            notify('JSON backup downloaded.');
        } catch (error) {
            notify(error instanceof Error ? error.message : 'The backup could not be downloaded.', 'error');
        }
    };
    const downloadDataPdf = () => {
        downloadBusinessPdf(backupData);
        notify('Business data PDF downloaded.');
    };
    const selectBackup = async (/** @type {import('react').ChangeEvent<HTMLInputElement>} */ event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        setImportError('');
        try {
            const {data, summary} = await readBackupFile(file);
            setImportCandidate({fileName: file.name, data, summary});
        } catch (error) {
            const message = error instanceof Error ? error.message : 'The selected backup could not be read.';
            setImportError(message);
            notify(message, 'error');
        }
    };

    return (
        <div>
            <PageHeader title="Settings"
                        description="Configure your store, notifications, security and data preferences."
                        actions={<button className="button button-primary" onClick={saveSettings}><Save
                            size={16}/>Save Changes</button>}/>
            <div className="settings-layout">
                <aside className="card settings-nav">
                    <button className={tab === 'store' ? 'active' : ''} onClick={() => setTab('store')}><Store
                        size={18}/><span><strong>Store Profile</strong><small>Business information</small></span><ChevronRight
                        size={15}/></button>
                    <button className={tab === 'notifications' ? 'active' : ''} onClick={() => setTab('notifications')}>
                        <Bell
                            size={18}/><span><strong>Notifications</strong><small>Alerts and summaries</small></span><ChevronRight
                        size={15}/></button>
                    <button className={tab === 'security' ? 'active' : ''} onClick={() => setTab('security')}>
                        <ShieldCheck size={18}/><span><strong>Security</strong><small>Sessions and access</small></span><ChevronRight
                        size={15}/></button>
                    <button className={tab === 'data' ? 'active' : ''} onClick={() => setTab('data')}><Database
                        size={18}/><span><strong>Data & Storage</strong><small>Backups and exports</small></span><ChevronRight
                        size={15}/></button>
                </aside>
                <section className="card settings-panel">
                    {tab === 'store' && <>
                        <div className="settings-panel-head"><span className="settings-head-icon"><Building2 size={22}/></span>
                            <div><h2>Store Profile</h2><p>This information appears throughout your RetailTrack
                                workspace.</p></div>
                        </div>
                        <div className="store-preview"><span
                            className="store-preview-logo">{form.storeName?.slice(0, 1)}</span>
                            <div><strong>{form.storeName}</strong><span><MapPin size={14}/>{form.location}</span></div>
                            <span className="badge badge-in"><span className="badge-dot"/>Active Store</span></div>
                        <div className="form-grid two-columns settings-form"><Field label="Store name" required><input
                            value={form.storeName}
                            onChange={(event) => set('storeName', event.target.value)}/></Field><Field label="Location"><input
                            value={form.location}
                            onChange={(event) => set('location', event.target.value)}/></Field><Field
                            label="Receipt address" hint="Shown at the top of receipts and purchase orders."><input
                            value={form.address || ''} onChange={(event) => set('address', event.target.value)}
                            placeholder="Street, city and country"/></Field><Field label="Contact phone">
                            <div className="input-with-icon"><Phone size={16}/><input value={form.phone}
                                                                                      onChange={(event) => set('phone', event.target.value)}/>
                            </div>
                        </Field><Field label="Business email">
                            <div className="input-with-icon"><Mail size={16}/><input type="email" value={form.email}
                                                                                     onChange={(event) => set('email', event.target.value)}/>
                            </div>
                        </Field><Field label="Currency"><PrettySelect value={form.currency}
                                                                      onChange={(event) => set('currency', event.target.value)}>
                            <option>Sri Lankan Rupee (LKR)</option>
                        </PrettySelect></Field><Field label="Timezone"><PrettySelect value="Asia/Colombo (GMT+5:30)"
                                                                                     disabled aria-label="Timezone">
                            <option>Asia/Colombo (GMT+5:30)</option>
                        </PrettySelect></Field></div>
                        <div className="settings-save-row"><span>Changes are saved to the local data store</span>
                            <button className="button button-primary" onClick={saveSettings}>Save Store
                                Profile
                            </button>
                        </div>
                    </>}
                    {tab === 'notifications' && <>
                        <div className="settings-panel-head"><span className="settings-head-icon"><Bell
                            size={22}/></span>
                            <div><h2>Notification Preferences</h2><p>Choose which operational updates you want to
                                receive.</p></div>
                        </div>
                        <div className="settings-toggle-list"><Toggle checked={form.lowStockAlerts}
                                                                      onChange={(value) => set('lowStockAlerts', value)}
                                                                      label="Low stock alerts"
                                                                      description="Show an alert when a product reaches its minimum stock level."/><Toggle
                            checked={form.saleNotifications} onChange={(value) => set('saleNotifications', value)}
                            label="New sale notifications"
                            description="Receive an activity notification after each completed sale."/><Toggle
                            checked={form.weeklySummary} onChange={(value) => set('weeklySummary', value)}
                            label="Weekly business summary"
                            description="Prepare a weekly summary of sales and inventory movement."/><Toggle
                            checked={form.emailAlerts} onChange={(value) => set('emailAlerts', value)}
                            label="Email notifications"
                            description="Also send critical stock alerts to your business email."/></div>
                        <div className="info-callout">Email delivery requires a configured email service. In-app stock
                            alerts remain available regardless of these preferences.
                        </div>
                        <div className="settings-save-row"><span>Preferences apply to Chamindu’s account</span>
                            <button className="button button-primary" onClick={saveSettings}>Save
                                Preferences
                            </button>
                        </div>
                    </>}
                    {tab === 'security' && <>
                        <div className="settings-panel-head"><span className="settings-head-icon"><ShieldCheck
                            size={22}/></span>
                            <div><h2>Security & Access</h2><p>Your workspace is protected by role-based access
                                control.</p></div>
                        </div>
                        <div className="security-status-card"><span><ShieldCheck size={26}/></span>
                            <div><strong>Security Protected</strong><p>Administrator permissions are active for this
                                account.</p></div>
                            <span className="badge badge-in"><span className="badge-dot"/>Healthy</span></div>
                        <div className="session-list"><h3>Active Session</h3>
                            <div><span className="session-icon"><LockKeyhole size={19}/></span>
                                <div><strong>Current browser</strong><p>This browser is signed in to your account.</p>
                                </div>
                                <span className="badge badge-in">Current</span></div>
                        </div>
                    </>}
                    {tab === 'data' && <>
                        <div className="settings-panel-head"><span className="settings-head-icon"><Database size={22}/></span>
                            <div><h2>Data & Storage</h2><p>Export business records and review local storage usage.</p>
                            </div>
                        </div>
                        <div className="data-summary-grid">
                            <div><strong>{products.length}</strong><span>Products</span></div>
                            <div><strong>{sales.length}</strong><span>Sales</span></div>
                            <div><strong>{returns.length}</strong><span>Returns</span></div>
                            <div><strong>{purchaseOrders.length}</strong><span>Purchase Orders</span></div>
                            <div><strong>{transactions.length}</strong><span>Movements</span></div>
                            <div><strong>{users.length}</strong><span>Users</span></div>
                        </div>
                        <div className="data-action-card"><span><Download size={22}/></span>
                            <div><strong>Export backup or business PDF</strong><p>JSON supports full restoration. PDF
                                provides readable business tables for sharing and printing.</p></div>
                            <div className="data-action-buttons">
                                <button className="button button-secondary" onClick={downloadDataExport}>Export JSON
                                </button>
                                <button className="button button-secondary" onClick={downloadDataPdf}>Export PDF
                                </button>
                            </div>
                        </div>
                        <div className="data-action-card"><span><Upload size={22}/></span>
                            <div><strong>Import JSON backup</strong><p>Validate a backup, review its record counts and
                                replace current business data after confirmation.</p><input ref={backupFileRef}
                                                                                            type="file"
                                                                                            accept=".json,application/json"
                                                                                            onChange={selectBackup}
                                                                                            hidden/></div>
                            <button className="button button-primary" onClick={() => backupFileRef.current?.click()}>
                                <Upload size={16}/>Choose File
                            </button>
                        </div>
                        {importError && <div className="backup-import-error" role="alert">{importError}</div>}
                        <div className="info-callout">Backup imports replace business records on the server but never
                            import or change account passwords. You will be asked for your password to confirm.
                        </div>
                    </>}
                </section>
            </div>
            <Modal open={Boolean(importCandidate)} onClose={() => setImportCandidate(null)}
                   title="Import backup and replace current data?" subtitle={importCandidate?.fileName || ''} footer={<>
                <button className="button button-secondary" onClick={() => setImportCandidate(null)}>Cancel</button>
                <button className="button button-primary" onClick={async () => {
                    if (!importCandidate) return;
                    const imported = await importBackup(importCandidate.data);
                    if (imported !== false) setImportCandidate(null);
                }}><Upload size={16}/>Import & Replace
                </button>
            </>}>
                {importCandidate &&
                    <div className="backup-import-summary"><p>This validated backup contains the following records.
                        Current business data will be replaced.</p>
                        <div className="data-summary-grid">
                            <div><strong>{importCandidate.summary.products ?? 0}</strong><span>Products</span></div>
                            <div><strong>{importCandidate.summary.sales ?? 0}</strong><span>Sales</span></div>
                            <div><strong>{importCandidate.summary.usersToAdd ?? 0}</strong><span>New users</span></div>
                            <div>
                                <strong>{importCandidate.summary.inventoryTransactions ?? 0}</strong><span>Movements</span>
                            </div>
                        </div>
                        <div className="info-callout">Passwords are never included in a backup. Existing user accounts
                            and
                            their passwords stay unchanged.
                        </div>
                    </div>}
            </Modal>
        </div>
    );
}

/** @param {{ open: boolean, onClose: () => void }} props */
function PasswordModal({open, onClose}) {
    const {notify, changePassword} = useStore();
    const [form, setForm] = useState({current: '', next: '', confirm: ''});
    const [error, setError] = useState('');
    useEffect(() => {
        if (open) {
            setForm({current: '', next: '', confirm: ''});
            setError('');
        }
    }, [open]);
    const submit = async (/** @type {import('react').FormEvent<HTMLFormElement>} */ event) => {
        event.preventDefault();
        if (!form.current) {
            setError('Enter your current password.');
            return;
        }
        if (form.next !== form.confirm) {
            setError('New passwords do not match.');
            return;
        }
        const result = await changePassword(form.current, form.next);
        if (!result.ok) {
            setError(result.message);
            return;
        }
        notify('Your sign-in password was updated.');
        onClose();
    };
    return <Modal open={open} onClose={onClose} title="Update secure password"
                  subtitle="Use at least 8 characters and avoid reusing a password." footer={<>
        <button className="button button-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" form="password-form" className="button button-primary">Update Password</button>
    </>}>
        <form id="password-form" onSubmit={submit} className="form-stack"><Field label="Current password"
                                                                                 required><input type="password"
                                                                                                 value={form.current}
                                                                                                 onChange={(event) => setForm({
                                                                                                     ...form,
                                                                                                     current: event.target.value
                                                                                                 })}/></Field><Field
            label="New password" required><input type="password" value={form.next} onChange={(event) => setForm({
            ...form,
            next: event.target.value
        })}/></Field><Field label="Confirm new password" required error={error}><input type="password"
                                                                                       value={form.confirm}
                                                                                       onChange={(event) => setForm({
                                                                                           ...form,
                                                                                           confirm: event.target.value
                                                                                       })}/></Field></form>
    </Modal>;
}

/** @param {{ forcePasswordChange?: boolean }} props */
export function Profile({forcePasswordChange = false}) {
    const {profile, session, users, updateProfile, notify} = useStore();
    const currentUser = users.find((user) => user.id === session.userId);
    const emailVerified = currentUser?.emailVerified === true || session.emailVerified === true;
    /** @type {{ name: string, email: string, phone: string, avatar?: string | null, role: import('../types.js').Role }} */
    const account = {
        name: session.name,
        email: session.email,
        phone: currentUser?.phone || profile.phone || '',
        avatar: session.avatar,
        role: session.role,
    };
    const [form, setForm] = useState(account);
    const [formDirty, setFormDirty] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const emailChanged = form.email.trim().toLowerCase() !== (session.email || '').toLowerCase();
    const [passwordOpen, setPasswordOpen] = useState(forcePasswordChange);
    const [avatarUploading, setAvatarUploading] = useState(false);
    const [avatarProgress, setAvatarProgress] = useState(0);
    const fileRef = useRef(/** @type {HTMLInputElement | null} */ (null));
    useEffect(() => {
        if (!formDirty) setForm(account);
    }, [session.userId, session.name, session.email, session.avatar, profile, formDirty]);
    useEffect(() => {
        if (forcePasswordChange) setPasswordOpen(true);
    }, [forcePasswordChange]);
    const permissions = rolePermissions[session.role] || [];
    const changePhoto = (/** @type {import('react').ChangeEvent<HTMLInputElement>} */ event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            notify('Choose an image smaller than 2 MB.', 'error');
            return;
        }
        const reader = new FileReader();
        setAvatarUploading(true);
        setAvatarProgress(5);
        reader.onprogress = (progressEvent) => {
            if (progressEvent.lengthComputable) setAvatarProgress(Math.max(5, Math.round((progressEvent.loaded / progressEvent.total) * 65)));
        };
        reader.onload = async () => {
            const avatar = /** @type {string} */ (reader.result);
            setForm((current) => ({...current, avatar}));
            setFormDirty(true);
            setAvatarProgress(75);
            try {
                await updateProfile({avatar});
                setAvatarProgress(100);
            } finally {
                window.setTimeout(() => {
                    setAvatarUploading(false);
                    setAvatarProgress(0);
                }, 350);
            }
        };
        reader.onerror = () => {
            setAvatarUploading(false);
            setAvatarProgress(0);
            notify('The profile image could not be read.', 'error');
        };
        reader.readAsDataURL(file);
    };
    return (
        <div>
            <PageHeader breadcrumb={<><span>Account</span><ChevronRight size={13}/><span>Profile</span></>}
                        title="My Profile"
                        description="Manage your personal details and review your assigned system access."/>
            <section className="profile-hero card">
                <div className={`profile-photo-wrap ${form.avatar ? 'has-photo' : ''}`}>
                    <Avatar name={form.name} src={form.avatar} size="profile"/>
                    <div className="profile-photo-actions">
                        <button type="button" className="profile-photo-change" onClick={() => fileRef.current?.click()}
                                disabled={avatarUploading}
                                aria-label={avatarUploading ? 'Uploading profile photo' : 'Change profile photo'}
                                title="Change profile photo">
                            <Camera size={18}/>
                        </button>
                        {form.avatar && <button type="button"
                                                className="profile-photo-delete button button-danger-outline button-small"
                                                onClick={async () => {
                                                    setAvatarUploading(true);
                                                    setAvatarProgress(60);
                                                    try {
                                                        await updateProfile({avatar: null});
                                                        setForm((current) => ({...current, avatar: null}));
                                                        setFormDirty(false);
                                                        setAvatarProgress(100);
                                                    } finally {
                                                        window.setTimeout(() => {
                                                            setAvatarUploading(false);
                                                            setAvatarProgress(0);
                                                        }, 350);
                                                    }
                                                }} disabled={avatarUploading}
                                                aria-label={avatarUploading ? 'Removing profile photo' : 'Delete profile photo'}
                                                title="Delete profile photo"><Trash2 size={18}/></button>}
                    </div>
                    {avatarUploading && <div className="profile-upload-progress" role="status" aria-live="polite">
                        <div className="profile-upload-progress-label">
                            <span>{form.avatar ? 'Saving profile image' : 'Removing profile image'}</span><strong>{avatarProgress}%</strong>
                        </div>
                        <div className="profile-upload-progress-track"><span style={{width: `${avatarProgress}%`}}/>
                        </div>
                    </div>}
                    <input ref={fileRef} type="file" accept="image/*" onChange={changePhoto} hidden/>
                </div>
                <div className="profile-hero-copy"><h2>{form.name}</h2>
                    <div><span className="admin-badge">{session.role.toUpperCase()}</span><span><Mail
                        size={15}/>{form.email}</span></div>
                </div>
                <span className={`security-label ${emailVerified ? '' : 'verification-pending'}`}>{emailVerified ?
                    <ShieldCheck size={16}/> :
                    <Mail size={16}/>}{emailVerified ? 'Email verified' : 'Email not verified'}</span></section>
            <EmailVerification/>
            <form className="card profile-settings-card" onSubmit={(event) => {
                event.preventDefault();
                if (emailChanged && !currentPassword) {
                    notify('Enter your current password to change your email address.', 'error');
                    return;
                }
                Promise.resolve(updateProfile({...form, currentPassword: emailChanged ? currentPassword : undefined}))
                    .then((saved) => {
                        if (saved) {
                            setCurrentPassword('');
                            setFormDirty(false);
                        }
                    });
            }}>
                <div className="profile-form-grid">
                    <section className="form-section">
                        <div className="form-section-heading"><span><UserRound size={18}/></span>
                            <div><h2>Personal Details</h2><p>Your account contact information.</p></div>
                        </div>
                        <Field label="Full Name"><input aria-label="Full Name" value={form.name}
                                                        onChange={(event) => {
                                                            setForm({...form, name: event.target.value});
                                                            setFormDirty(true);
                                                        }}/></Field><Field label="Email Address"><input
                        aria-label="Email Address" type="email" value={form.email}
                        onChange={(event) => {
                            setForm({...form, email: event.target.value});
                            setFormDirty(true);
                        }}/></Field>{emailChanged &&
                        <Field label="Current Password" hint="Required to change the email address on your account.">
                            <input aria-label="Current Password" type="password" autoComplete="current-password"
                                   value={currentPassword}
                                   onChange={(event) => setCurrentPassword(event.target.value)}/>
                        </Field>}<Field
                        label="Phone Number"><input aria-label="Phone Number" value={form.phone}
                                                    onChange={(event) => {
                                                        setForm({...form, phone: event.target.value});
                                                        setFormDirty(true);
                                                    }}/></Field></section>
                    <section className="form-section">
                        <div className="form-section-heading"><span><ShieldCheck size={18}/></span>
                            <div><h2>System Role & Access</h2><p>Permissions assigned by the system owner.</p></div>
                        </div>
                        <Field label="Account Role"
                               hint="Role permissions are managed by the System Owner and cannot be edited here.">
                            <div className="input-with-icon readonly"><input aria-label="Account Role"
                                                                             value={session.role} readOnly/><LockKeyhole
                                size={17}/></div>
                        </Field><Field label="Change Password">
                        <button type="button" className="password-update-button" onClick={() => setPasswordOpen(true)}>
                            <KeyRound size={17}/><span>Update secure password</span><ChevronRight size={17}/></button>
                    </Field>
                        <div className="permission-block"><label>Assigned Permissions</label>
                            <div>{permissions.map((permission) => <span key={permission}><Check size={14}/>{permission}</span>)}</div>
                        </div>
                    </section>
                </div>
                <div className="form-card-footer"><span className="autosave-note"><ShieldCheck size={16}/>Changes are saved to the local data store</span>
                    <div>
                        <button type="button" className="button button-secondary"
                                onClick={() => {
                                    setForm(account);
                                    setCurrentPassword('');
                                }}>Cancel
                        </button>
                        <button type="submit" className="button button-primary">Save Changes</button>
                    </div>
                </div>
            </form>
            <PasswordModal open={passwordOpen} onClose={() => setPasswordOpen(false)}/>
        </div>
    );
}