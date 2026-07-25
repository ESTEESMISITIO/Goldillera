import LoginForm from "./login-form";

export default function LoginPage() {
  return <main className="loginPage"><section className="loginCard">
    <div className="brand"><img src="/gol-dillera-crest.png" alt="Escudo Gol Dillera F.C." /><div><b>GOL DILLERA</b><span>MATCHDAY</span></div></div>
    <p className="eyebrow">ACCESO PRIVADO</p>
    <h1>Tu equipo, en una sola cancha digital.</h1>
    <p className="muted">Ingresa con un correo autorizado. Te enviaremos un enlace seguro para acceder.</p>
    <LoginForm />
    <p className="small">Solo administradores, planilladores e invitados autorizados.</p>
  </section></main>;
}
