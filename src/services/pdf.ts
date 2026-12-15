// Generación del certificado en PDF 100 % en cliente con jsPDF (carga diferida) · REQ-09
import type { jsPDF as JsPDF } from 'jspdf';
import type { DatosCertificado } from '../domain/certificado';
import { nombreArchivoPdf } from '../domain/certificado';
import { euros, fechaCorta, fechaLarga } from '../domain/formato';

const MARGEN = 20;
const ANCHO = 210 - MARGEN * 2;
const ALTO_PAGINA = 297;
// Paleta del emblema oficial (mismos valores que src/styles/global.css)
const PRIMARIO: [number, number, number] = [1, 37, 90]; // #01255A
const ACENTO: [number, number, number] = [218, 16, 30]; // #DA101E (solo líneas decorativas)
const TEXTO: [number, number, number] = [23, 32, 51]; // #172033
const GRIS: [number, number, number] = [74, 85, 104]; // #4A5568

class Maquetador {
  y = MARGEN;
  constructor(private doc: JsPDF) {}

  interlineado(tamano: number): number {
    return tamano * 0.3528 * 1.45;
  }

  asegurar(alto: number): void {
    if (this.y + alto > ALTO_PAGINA - 25) {
      this.doc.addPage();
      this.y = MARGEN;
    }
  }

  parrafo(texto: string, opciones: { tamano?: number; negrita?: boolean; color?: [number, number, number]; espacio?: number } = {}): void {
    const { tamano = 10.5, negrita = false, color = TEXTO, espacio = 3 } = opciones;
    this.doc.setFont('helvetica', negrita ? 'bold' : 'normal');
    this.doc.setFontSize(tamano);
    this.doc.setTextColor(...color);
    const lineas = this.doc.splitTextToSize(texto, ANCHO) as string[];
    const lh = this.interlineado(tamano);
    for (const l of lineas) {
      this.asegurar(lh);
      this.doc.text(l, MARGEN, this.y);
      this.y += lh;
    }
    this.y += espacio;
  }
}

const RUTA_LOGO_OFICIAL = `${import.meta.env.BASE_URL}logo-vida-unica.png`;
const LADO_LOGO_PX = 240;
const ESPERA_LOGO_MS = 4000;

/**
 * Rasteriza el logotipo (oficial o subido, incluido SVG) en un JPEG de 240 px sobre fondo blanco.
 * Solo carga recursos del mismo origen o data URL. Devuelve null si algo falla.
 */
async function logoComoDataUrl(origen: string): Promise<string | null> {
  try {
    const img = new Image();
    img.decoding = 'async';
    const cargada = new Promise<void>((ok, ko) => {
      img.onload = () => ok();
      img.onerror = () => ko(new Error('logo no disponible'));
    });
    const tiempo = new Promise<never>((_, ko) => window.setTimeout(() => ko(new Error('tiempo agotado')), ESPERA_LOGO_MS));
    img.src = origen;
    await Promise.race([cargada, tiempo]);
    const lienzo = document.createElement('canvas');
    lienzo.width = LADO_LOGO_PX;
    lienzo.height = LADO_LOGO_PX;
    const ctx = lienzo.getContext('2d');
    if (!ctx || !img.naturalWidth) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, LADO_LOGO_PX, LADO_LOGO_PX);
    const escala = Math.min(LADO_LOGO_PX / img.naturalWidth, LADO_LOGO_PX / img.naturalHeight);
    const w = img.naturalWidth * escala;
    const h = img.naturalHeight * escala;
    ctx.drawImage(img, (LADO_LOGO_PX - w) / 2, (LADO_LOGO_PX - h) / 2, w, h);
    return lienzo.toDataURL('image/jpeg', 0.9);
  } catch {
    return null;
  }
}

export async function descargarCertificadoPdf(c: DatosCertificado): Promise<string> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const titulo = c.tipo === 'anual' ? `Certificado anual de donaciones · Ejercicio ${c.ejercicio}` : 'Certificado de donación';
  doc.setProperties({
    title: `${titulo} · ${c.entidad.marca}`,
    subject: 'Certificado de donación (artículo 24 de la Ley 49/2002)',
    author: c.entidad.denominacion,
    keywords: `certificado, donación, Ley 49/2002, ${c.codigo}`,
    creator: 'Vida Única · prototipo local',
  });
  try {
    doc.setLanguage('es-ES' as Parameters<JsPDF['setLanguage']>[0]);
  } catch {
    /* idioma opcional */
  }

  const m = new Maquetador(doc);

  // Cabecera: logotipo (si se puede cargar) + texto institucional, que siempre aparece
  let xTexto = MARGEN;
  const logo = await logoComoDataUrl(c.entidad.logoDataUrl ?? RUTA_LOGO_OFICIAL);
  if (logo) {
    try {
      doc.addImage(logo, 'JPEG', MARGEN, m.y - 1, 20, 20, 'logo', 'FAST');
      xTexto = MARGEN + 24;
    } catch {
      xTexto = MARGEN; // fallback: solo texto institucional
    }
  }

  doc.setTextColor(...PRIMARIO);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(c.entidad.denominacion, xTexto, m.y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...GRIS);
  doc.text(`NIF ${c.entidad.nif} · ${c.entidad.domicilio}`, xTexto, m.y + 11.5, { maxWidth: ANCHO - (xTexto - MARGEN) });
  doc.text(`${c.entidad.email} · ${c.entidad.telefono}`, xTexto, m.y + 16);
  m.y += 24;
  doc.setDrawColor(...ACENTO);
  doc.setLineWidth(0.6);
  doc.line(MARGEN, m.y, MARGEN + ANCHO, m.y);
  m.y += 9;

  // Título y referencia
  m.parrafo(titulo.toUpperCase(), { tamano: 14, negrita: true, color: PRIMARIO, espacio: 1 });
  m.parrafo(`Código de certificado: ${c.codigo} · Fecha de emisión: ${fechaCorta(c.fechaEmision)}`, { tamano: 9.5, color: GRIS, espacio: 6 });

  // Cuerpo legal (mismos textos que la pantalla)
  m.parrafo(c.parrafos.introduccion);
  m.parrafo('CERTIFICA:', { negrita: true });
  m.parrafo(c.parrafos.certifica);

  // Tabla de donaciones
  const cols = [
    { t: 'Fecha', w: 26 },
    { t: 'Forma de pago', w: 44 },
    { t: 'Modalidad', w: 38 },
    { t: 'Código', w: 34 },
    { t: 'Importe', w: 28 },
  ];
  const filaAlto = 7;
  m.asegurar(filaAlto * 2);
  doc.setFillColor(...PRIMARIO);
  doc.rect(MARGEN, m.y - 5, ANCHO, filaAlto, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  let x = MARGEN + 2;
  cols.forEach((col, i) => {
    doc.text(col.t, i === cols.length - 1 ? x + col.w - 4 : x, m.y, { align: i === cols.length - 1 ? 'right' : 'left' });
    x += col.w;
  });
  m.y += filaAlto;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...TEXTO);
  c.lineas.forEach((l, idx) => {
    m.asegurar(filaAlto);
    if (idx % 2 === 1) {
      doc.setFillColor(241, 245, 249);
      doc.rect(MARGEN, m.y - 5, ANCHO, filaAlto, 'F');
    }
    const valores = [fechaCorta(l.fecha), l.formaPago, l.modalidad, l.codigo, euros(l.importe)];
    let xx = MARGEN + 2;
    valores.forEach((v, i) => {
      doc.text(v, i === cols.length - 1 ? xx + cols[i].w - 4 : xx, m.y, { align: i === cols.length - 1 ? 'right' : 'left' });
      xx += cols[i].w;
    });
    m.y += filaAlto;
  });
  doc.setDrawColor(...TEXTO);
  doc.setLineWidth(0.3);
  doc.line(MARGEN, m.y - 4.5, MARGEN + ANCHO, m.y - 4.5);
  doc.setFont('helvetica', 'bold');
  doc.text(c.tipo === 'anual' ? `Total ejercicio ${c.ejercicio}` : 'Total', MARGEN + 2, m.y);
  doc.text(euros(c.total), MARGEN + ANCHO - 2, m.y, { align: 'right' });
  m.y += 10;

  m.parrafo(c.parrafos.mecenazgo);
  m.parrafo(c.parrafos.destino);
  m.parrafo(c.parrafos.irrevocable);
  m.parrafo(c.parrafos.cierre, { espacio: 10 });

  // Firma y sello
  m.asegurar(40);
  const yFirma = m.y;
  doc.setDrawColor(...GRIS);
  doc.setLineWidth(0.3);
  doc.line(MARGEN, yFirma + 18, MARGEN + 75, yFirma + 18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...TEXTO);
  doc.text(c.entidad.firmanteNombre, MARGEN, yFirma + 23);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(c.entidad.firmanteCargo, MARGEN, yFirma + 27.5);
  doc.text(`Firma · ${c.lugarEmision}, ${fechaLarga(c.fechaEmision)}`, MARGEN, yFirma + 32);
  doc.setDrawColor(...PRIMARIO);
  doc.setLineDashPattern([1.5, 1.5], 0);
  doc.roundedRect(MARGEN + ANCHO - 48, yFirma, 48, 34, 3, 3, 'S');
  doc.setLineDashPattern([], 0);
  doc.setTextColor(...PRIMARIO);
  doc.setFont('helvetica', 'bold');
  doc.text('Sello de la entidad', MARGEN + ANCHO - 24, yFirma + 15, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(c.entidad.marca, MARGEN + ANCHO - 24, yFirma + 20, { align: 'center' });

  // Pie en todas las páginas
  const paginas = doc.getNumberOfPages();
  for (let p = 1; p <= paginas; p++) {
    doc.setPage(p);
    doc.setFontSize(7.5);
    doc.setTextColor(...GRIS);
    doc.text(
      `${c.entidad.denominacion} · NIF ${c.entidad.nif} · Certificado ${c.codigo} · Documento generado localmente. Prototipo con datos ficticios.`,
      MARGEN, ALTO_PAGINA - 12, { maxWidth: ANCHO - 20 },
    );
    doc.text(`Página ${p} de ${paginas}`, MARGEN + ANCHO, ALTO_PAGINA - 12, { align: 'right' });
  }

  const nombre = nombreArchivoPdf(c);
  doc.save(nombre);
  return nombre;
}
