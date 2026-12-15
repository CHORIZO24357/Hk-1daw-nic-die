// Acceso al panel con PIN verificado por hash SHA-256 (Web Crypto) · REQ-20
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { CampoTexto } from '../../components/Campos';
import { Pagina } from '../../components/Pagina';
import { PIN_DEMO_PUBLICO, verificarPin } from '../../services/cripto';
import { useApp } from '../../state/AppContext';
import { useAvisos } from '../../state/Avisos';
import { useSesion } from '../../state/Sesion';

const MAX_INTENTOS = 5;
const BLOQUEO_MS = 30_000;
const CLAVE_INTENTOS = 'vidaunica:acceso:intentos';
const CLAVE_BLOQUEO = 'vidaunica:acceso:bloqueo';

function leerNumero(clave: string): number {
  try {
    return Number(sessionStorage.getItem(clave) ?? 0) || 0;
  } catch {
    return 0;
  }
}

function escribirNumero(clave: string, n: number): void {
  try {
    sessionStorage.setItem(clave, String(n));
  } catch {
    /* sin sesión */
  }
}

export function AccesoGestion({ children }: { children: ReactNode }) {
  const { estado } = useApp();
  const { gestionDesbloqueada, desbloquearGestion } = useSesion();
  const { anunciar } = useAvisos();
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string>();
  const [comprobando, setComprobando] = useState(false);
  const [ahora, setAhora] = useState(Date.now());

  const bloqueoHasta = leerNumero(CLAVE_BLOQUEO);
  const bloqueado = bloqueoHasta > ahora;

  useEffect(() => {
    if (!bloqueado) return;
    const t = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [bloqueado]);

  if (!estado.seguridad.protegerPanel || gestionDesbloqueada) return <>{children}</>;

  const comprobar = async (valor: string) => {
    if (bloqueado) return;
    setComprobando(true);
    try {
      const ok = await verificarPin(valor, estado.seguridad); // compara hashes, nunca texto plano
      if (ok) {
        escribirNumero(CLAVE_INTENTOS, 0);
        desbloquearGestion();
        anunciar('Acceso concedido al panel de gestión.');
        return;
      }
      const intentos = leerNumero(CLAVE_INTENTOS) + 1;
      escribirNumero(CLAVE_INTENTOS, intentos);
      if (intentos >= MAX_INTENTOS) {
        escribirNumero(CLAVE_BLOQUEO, Date.now() + BLOQUEO_MS);
        escribirNumero(CLAVE_INTENTOS, 0);
        setAhora(Date.now());
        setError('Demasiados intentos. Espera 30 segundos antes de volver a probar.');
      } else {
        setError(`El PIN no es correcto. Te quedan ${MAX_INTENTOS - intentos} intentos.`);
      }
      document.getElementById('pin')?.focus();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo comprobar el PIN.');
    } finally {
      setComprobando(false);
    }
  };

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!pin) {
      setError('Escribe el PIN.');
      document.getElementById('pin')?.focus();
      return;
    }
    void comprobar(pin);
  };

  const segundos = Math.max(0, Math.ceil((bloqueoHasta - ahora) / 1000));

  return (
    <Pagina titulo="Acceso a la gestión de Vida Única" entradilla={<p>Zona interna para el equipo de la asociación: ficha de la entidad, donantes, donaciones, certificados y Modelo 182.</p>}>
      <div className="rejilla rejilla--2">
        <section className="tarjeta" aria-labelledby="acceso-form">
          <h2 id="acceso-form">Introduce el PIN</h2>
          <form onSubmit={enviar} noValidate className="formulario pila">
            <CampoTexto
              id="pin"
              etiqueta="PIN de acceso"
              type="password"
              valor={pin}
              onCambio={setPin}
              requerido
              autoComplete="current-password"
              error={error}
              disabled={bloqueado}
            />
            <div aria-live="polite">{bloqueado && <p className="aviso-alerta">Acceso bloqueado temporalmente. Podrás volver a intentarlo en {segundos} s.</p>}</div>
            <div className="acciones">
              <button type="submit" className="boton boton--primario" disabled={bloqueado || comprobando} aria-busy={comprobando}>
                {comprobando ? 'Comprobando…' : 'Entrar'}
              </button>
            </div>
          </form>
        </section>
        <section className="tarjeta tarjeta--demo" aria-labelledby="acceso-demo">
          <h2 id="acceso-demo"><span aria-hidden="true">ℹ </span>Aviso de demostración</h2>
          <p>Este PIN es <strong>público y solo para la demo</strong>: <code>{PIN_DEMO_PUBLICO}</code></p>
          <p>
            La aplicación no guarda el PIN: guarda su huella <abbr title="Secure Hash Algorithm de 256 bits">SHA-256</abbr> con sal y
            la compara con la del PIN que escribes, usando la Web Crypto API del navegador. Tras 5 intentos fallidos se bloquea 30 segundos.
          </p>
          <p className="nota">En una entidad real el acceso se haría con usuario personal, servidor y un algoritmo de derivación lenta (PBKDF2 o Argon2).</p>
          <button type="button" className="boton boton--secundario" disabled={bloqueado || comprobando} onClick={() => void comprobar(PIN_DEMO_PUBLICO)}>
            Acceso rápido para el jurado
          </button>
        </section>
      </div>
    </Pagina>
  );
}
