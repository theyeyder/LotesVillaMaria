import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FileSpreadsheet, Printer, X } from "lucide-react";
import "./VistaPreviaInforme.css";

/** El documento se aísla de la aplicación: solo se imprime el informe. */
export default function VistaPreviaInforme({ html, onExcel, onCerrar }) {
  const dialogo = useRef(null);
  const documento = useRef(null);
  const [listo, setListo] = useState(false);
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    const modal = dialogo.current;
    const anterior = document.activeElement;
    modal.showModal();
    return () => {
      if (modal.open) modal.close();
      if (anterior?.isConnected) anterior.focus();
    };
  }, []);

  const imprimir = () => {
    const ventana = documento.current?.contentWindow;
    if (!listo || !ventana) return;
    setMensaje("");
    try {
      ventana.focus();
      ventana.print();
    } catch (error) {
      console.error("Error al imprimir el informe:", error);
      setMensaje("No fue posible abrir la impresión. Inténtalo nuevamente.");
    }
  };

  const descargarExcel = () => {
    try {
      const correcto = onExcel();
      setMensaje(correcto ? "Archivo Excel generado correctamente." : "No fue posible generar el archivo Excel.");
    } catch (error) {
      console.error("Error al exportar Excel:", error);
      setMensaje("No fue posible generar el archivo Excel.");
    }
  };

  return createPortal(
    <dialog
      ref={dialogo}
      className="lvm-vista-informe"
      aria-labelledby="lvm-vista-informe-titulo"
      onCancel={(event) => { event.preventDefault(); onCerrar(); }}
      onKeyDown={(event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "p") {
          event.preventDefault();
          imprimir();
        }
      }}
    >
      <header className="lvm-vista-informe-cabecera">
        <div>
          <h2 id="lvm-vista-informe-titulo">Vista previa del informe</h2>
          <p>Selecciona la orientación, el papel y los márgenes al imprimir.</p>
        </div>
        <button type="button" className="lvm-vista-informe-x" onClick={onCerrar} aria-label="Cerrar vista previa"><X size={21} /></button>
      </header>
      <div className="lvm-vista-informe-barra">
        <button type="button" className="lvm-vista-informe-primario" disabled={!listo} onClick={imprimir}><Printer size={17} /> Imprimir / PDF</button>
        <button type="button" onClick={descargarExcel}><FileSpreadsheet size={17} /> Descargar Excel</button>
        <button type="button" onClick={onCerrar}>Cerrar</button>
        <span className="lvm-vista-informe-mensaje" role="status">{mensaje || (!listo ? "Preparando informe…" : "")}</span>
      </div>
      <iframe
        ref={documento}
        title="Documento del informe"
        className="lvm-vista-informe-documento"
        srcDoc={html}
        onLoad={() => setListo(true)}
      />
    </dialog>,
    document.body
  );
}
