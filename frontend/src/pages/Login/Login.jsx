import loginHeroImage from "../../assets/Imaglogin.png";
import { useState } from "react";
import { Eye, EyeOff, KeyRound, LockKeyhole, UserRound } from "lucide-react";
import Button from "../../components/ui/Button";
import "./Login.css";

export default function Login({ onLogin }) {
  const [show, setShow] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = e => {
    e.preventDefault();
    if (username.trim() === "ADMIN" && password === "123456") { setError(""); onLogin(); }
    else setError("Usuario o contraseña incorrectos. Esta validación es temporal hasta conectar MongoDB.");
  };
  return <main className="login-page">
    <div className="login-card">
      <section className="login-hero" style={{ padding: 0, overflow: "hidden" }}>
        <img
          src={loginHeroImage}
          alt="Proyecto Villa Maria"
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "46%",
            maxWidth: "280px",
            height: "auto",
            maxHeight: "58%",
            objectFit: "contain",
            display: "block"
          }}
        />
      </section>
      <section className="login-form-wrap">
        <form className="login-form" onSubmit={submit}>
          <h2 className="serif-title"><center>Lot Web</center></h2>
          <p className="page-eyebrow"><center>Acceso al sistema</center></p>
            <h4 className="serif-title"><center>Ingresar Credenciales</center></h4>
          <label><center>Usuario</center><div className="login-input"><UserRound /><input value={username} onChange={e=>setUsername(e.target.value)} required /></div></label>
          <label><center>Contraseña</center><div className="login-input"><LockKeyhole /><input type={show?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} required /><button type="button" onClick={()=>setShow(v=>!v)}>{show?<EyeOff/>:<Eye/>}</button></div></label>
          {error && <div className="login-error">{error}</div>}
          <Button className="login-submit"><KeyRound /> Ingresar</Button>
       
        </form>
      </section>
    </div>
  </main>;  
}
