import { useEffect, useRef, useState } from "react";
import {
  LayoutDashboard, Users, MapPinned, HandCoins, BadgeDollarSign,
  CircleDollarSign, WalletCards, CreditCard, ReceiptText, BarChart3,
  Tractor, Clock3, LogOut, Menu, X, ChevronDown, ChevronRight,
  BriefcaseBusiness, UserCircle, FileText, Check, ArrowUpCircle,
} from "lucide-react";
import "./Navbar.css";

const home = { id: "dashboard", label: "Dashboard", icon: LayoutDashboard };
const reports = { id: "reportes", label: "Reportes", icon: BarChart3 };
const groups = [
  { id: "comercial", label: "Comercial", icon: BriefcaseBusiness, items: [
    { id: "clientes", label: "Clientes", icon: Users },
    { id: "lotes", label: "Lotes", icon: MapPinned },
    { id: "ventas", label: "Ventas", icon: HandCoins },
    { id: "vendedores", label: "Vendedores", icon: BadgeDollarSign },
    { id: "comisiones", label: "Comisiones", icon: CircleDollarSign },
  ] },
  { id: "financiero", label: "Financiero", icon: WalletCards, items: [
    { id: "cuotas", label: "Cuotas", icon: WalletCards },
    { id: "pagos", label: "Pagos", icon: CreditCard },
    { id: "cartera", label: "Cartera", icon: CircleDollarSign },
    { id: "egresos", label: "Egresos", icon: ArrowUpCircle },
    { id: "comprobantes", label: "Comprobantes", icon: ReceiptText },
    { id: "facturas", label: "Facturas", icon: FileText },
  ] },
  { id: "operaciones", label: "Operaciones", icon: Tractor, items: [
    { id: "maquinaria", label: "Maquinaria", icon: Tractor },
    { id: "horas", label: "Horas trabajadas", icon: Clock3 },
  ] },
];
const allItems = [home, ...groups.flatMap(group => group.items), reports];
const logo = `${import.meta.env.BASE_URL}IconoWeb/Iconoweb.png`;

export default function Navbar({ active, onNavigate, onLogout, onNewPayment }) {
  const [openGroup, setOpenGroup] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const headerRef = useRef(null);
  const mobileRef = useRef(null);
  const triggers = useRef({});
  const current = allItems.find(item => item.id === active) || home;
  const category = groups.find(group => group.items.some(item => item.id === active));
  const CurrentIcon = current.icon;

  const closeAll = () => { setOpenGroup(null); setMobileOpen(false); };
  const go = id => { closeAll(); onNavigate(id); };
  const toggleGroup = id => setOpenGroup(previous => previous === id ? null : id);

  useEffect(() => { setOpenGroup(null); setMobileOpen(false); }, [active]);
  useEffect(() => {
    const outside = event => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setOpenGroup(null); setMobileOpen(false);
      }
    };
    const escape = event => {
      if (event.key !== "Escape") return;
      if (openGroup) {
        setOpenGroup(null);
        triggers.current[openGroup]?.focus();
      } else if (mobileOpen) {
        setMobileOpen(false);
        mobileRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [openGroup, mobileOpen]);

  const directLink = item => {
    const Icon = item.icon;
    return <button type="button" className={`vmnav-link ${active === item.id ? "is-active" : ""}`}
      aria-current={active === item.id ? "page" : undefined} onClick={() => go(item.id)}>
      <Icon size={18} aria-hidden="true" /><span>{item.id === "dashboard" ? "Inicio" : item.label}</span>
    </button>;
  };

  return (
    <header className="navbar vmnav" ref={headerRef}>
      <div className="vmnav-bar">
        <button type="button" className="vmnav-brand" onClick={() => go("dashboard")} aria-label="Villa María, ir al inicio">
          <span className="vmnav-brand-mark">
            {logoFailed ? "VM" : <img src={logo} alt="" onError={() => setLogoFailed(true)} />}
          </span>
          <span className="vmnav-brand-text"><strong>Villa María</strong><small>Gestión de lotes</small></span>
        </button>
        <button type="button" className="vmnav-mobile-toggle" ref={mobileRef}
          aria-label={mobileOpen ? "Cerrar módulos" : "Mostrar módulos"} aria-expanded={mobileOpen} aria-controls="vmnav-main" onClick={() => { setMobileOpen(v => !v); setOpenGroup(null); }}>
          {mobileOpen ? <X size={21} /> : <Menu size={21} />}<span>Módulos</span>
        </button>
        <nav id="vmnav-main" aria-label="Módulos principales" className={`vmnav-links ${mobileOpen ? "is-open" : ""}`}>
          {directLink(home)}
          {groups.map(group => {
            const Icon = group.icon;
            const selected = category?.id === group.id;
            const expanded = openGroup === group.id;
            return <div className="vmnav-group" key={group.id}>
              <button type="button" className={`vmnav-link ${selected ? "is-active" : ""} ${expanded ? "is-expanded" : ""}`}
                ref={node => { triggers.current[group.id] = node; }}
                aria-expanded={expanded} aria-controls={`vmnav-${group.id}`} onClick={() => toggleGroup(group.id)}>
                <Icon size={18} aria-hidden="true" /><span>{group.label}</span><ChevronDown className="vmnav-chevron" size={15} aria-hidden="true" />
              </button>
              {expanded && <div className="vmnav-dropdown" id={`vmnav-${group.id}`}>
                <div className="vmnav-dropdown-title">{group.label}</div>
                {group.items.map(item => {
                  const ItemIcon = item.icon;
                  return <button key={item.id} type="button" className={`vmnav-option ${active === item.id ? "is-current" : ""}`}
                    aria-current={active === item.id ? "page" : undefined} onClick={() => go(item.id)}>
                    <ItemIcon size={18} aria-hidden="true" /><span>{item.label}</span>
                    {active === item.id && <Check size={16} className="vmnav-check" aria-hidden="true" />}
                  </button>;
                })}
              </div>}
            </div>;
          })}
          {directLink(reports)}
        </nav>
        <div className="vmnav-group vmnav-account">
          <button type="button" className={`vmnav-link vmnav-account-button ${openGroup === "account" ? "is-expanded" : ""}`}
            ref={node => { triggers.current.account = node; }} aria-label="Administrador"
            aria-expanded={openGroup === "account"} aria-controls="vmnav-account" onClick={() => { setMobileOpen(false); toggleGroup("account"); }}>
            <UserCircle size={23} aria-hidden="true" /><span>Administrador</span><ChevronDown size={15} className="vmnav-chevron" aria-hidden="true" />
          </button>
          {openGroup === "account" && <div className="vmnav-dropdown vmnav-account-dropdown" id="vmnav-account">
            <div className="vmnav-account-info"><strong>Administrador</strong><small>@admin</small></div>
            <button type="button" className="vmnav-option vmnav-logout" onClick={() => { closeAll(); onLogout(); }}><LogOut size={18} />Cerrar sesión</button>
          </div>}
        </div>
      </div>
      <div className="vmnav-context">
        <div className="vmnav-location">
          <span className="vmnav-current-icon"><CurrentIcon size={20} aria-hidden="true" /></span>
          <div className="vmnav-location-text">
            <div className="vmnav-breadcrumb"><span>Villa María</span><ChevronRight size={12} aria-hidden="true" /><span>{category?.label || (active === "reportes" ? "Informes" : "Principal")}</span></div>
            <strong>{current.label}</strong>
          </div>
        </div>
        <button type="button" className="vmnav-payment" onClick={() => { closeAll(); onNewPayment(); }}><CircleDollarSign size={19} aria-hidden="true" /><span>Registrar pago</span></button>
      </div>
    </header>
  );
}
