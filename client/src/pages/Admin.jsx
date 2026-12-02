import MonthSelector from "../components/MonthSelector";
import { useEffect, useState } from "react";
import axios from "axios";
import ResumenMensual from "../components/ResumenMensual";
import ResumenMensualProfesionales from "../components/ResumenMensualProfesionales";
import TodasLasAtencionesAdmin from "../components/TodasLasAtencionesAdmin";
import UserInfo from "../components/UserInfo";
import "../assets/css/admin.css";

export default function Admin({ user }) {
  const [sesiones, setSesiones] = useState([]);
  const [profesionales, setProfesionales] = useState([]);
  const [profesionalSeleccionado, setProfesionalSeleccionado] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmacion, setPasswordConfirmacion] = useState("");
  const [passwordMensaje, setPasswordMensaje] = useState("");
  const [guardandoPassword, setGuardandoPassword] = useState(false);
  const [mesActivo, setMesActivo] = useState(() => {
    const storedDate = localStorage.getItem("selectedMonthYear");
    return storedDate
      ? parseInt(storedDate.split("-")[1])
      : new Date().getMonth();
  });
  const [yearActivo, setYearActivo] = useState(() => {
    const storedDate = localStorage.getItem("selectedMonthYear");
    return storedDate
      ? parseInt(storedDate.split("-")[0])
      : new Date().getFullYear();
  });
  const [adminVisualization, setAdminVisualization] = useState(true);

  useEffect(() => {
    const fetchProfesionales = async () => {
      try {
        const response = await axios.get("/api/admin/profesionales", {
          withCredentials: true,
        });
        setProfesionales(response.data);
      } catch (err) {
        setPasswordMensaje(
          err.response?.data?.message ||
            "No se pudieron cargar los profesionales.",
        );
      }
    };

    fetchProfesionales();
  }, []);

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setPasswordMensaje("");

    if (!profesionalSeleccionado) {
      setPasswordMensaje("Selecciona un profesional.");
      return;
    }
    if (password.length < 8) {
      setPasswordMensaje("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (password !== passwordConfirmacion) {
      setPasswordMensaje("Las contraseñas no coinciden.");
      return;
    }

    setGuardandoPassword(true);
    try {
      const response = await axios.put(
        `/api/admin/profesionales/${profesionalSeleccionado}/password`,
        { password },
        { withCredentials: true },
      );
      setPasswordMensaje(response.data.message);
      setPassword("");
      setPasswordConfirmacion("");
    } catch (err) {
      setPasswordMensaje(
        err.response?.data?.message || "No se pudo cambiar la contraseña.",
      );
    } finally {
      setGuardandoPassword(false);
    }
  };

  useEffect(() => {
    const fetchSesiones = async () => {
      try {
        if (isNaN(mesActivo) || isNaN(yearActivo)) {
          console.error("Error: Parámetros inválidos al hacer la solicitud.");
          return;
        }
        const response = await axios.get(
          `/api/sesiones?month=${mesActivo - 1}&year=${yearActivo}`,
        );
        setSesiones(response.data);
      } catch (err) {
        console.error("Error al obtener las sesiones:", err);
      }
    };

    fetchSesiones();
  }, [mesActivo, yearActivo, adminVisualization]);

  const handleDateChange = (selectedMonthYear) => {
    const [year, month] = selectedMonthYear.split("-").map(Number);
    setMesActivo(month);
    setYearActivo(year);
  };

  const updateSesiones = (sorted) => {
    setSesiones(sorted);
  };

  const updateAdminVisualization = () => {
    setAdminVisualization(!adminVisualization);
  };

  return (
    <main className="admin-page">
      <header className="admin-header">
        <UserInfo user={user} />
        <div className="admin-month-wrap">
          <MonthSelector
            onMonthYearChange={handleDateChange}
            value={`${yearActivo}-${String(mesActivo).padStart(2, "0")}`}
          />
        </div>
      </header>

      <section className="admin-table-section">
        <TodasLasAtencionesAdmin
          sesiones={sesiones}
          updateSesiones={updateSesiones}
          updateAdminVisualization={updateAdminVisualization}
        />
      </section>

      <div className="admin-resumen-grid">
        <div className="admin-resumen-mensual">
          <ResumenMensual
            sesiones={sesiones}
            yearActivo={yearActivo}
            mesActivo={mesActivo}
          />
        </div>
        <div className="admin-montos-prof">
          <ResumenMensualProfesionales
            sesiones={sesiones}
            yearActivo={yearActivo}
            mesActivo={mesActivo}
          />
        </div>
      </div>

      <section className="admin-password-section card">
        <h1>Cambiar contraseña de una cuenta</h1>
        <form onSubmit={handlePasswordChange}>
          <label htmlFor="password-profesional">Cuenta</label>
          <select
            id="password-profesional"
            value={profesionalSeleccionado}
            onChange={(event) => setProfesionalSeleccionado(event.target.value)}
            required
          >
            <option value="">Selecciona una cuenta</option>
            {profesionales.map((profesional) => (
              <option key={profesional._id} value={profesional._id}>
                {profesional.nombre} ({profesional.email})
              </option>
            ))}
          </select>

          <label htmlFor="nueva-password">Nueva contraseña</label>
          <input
            id="nueva-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          <label htmlFor="confirmar-password">Confirmar contraseña</label>
          <input
            id="confirmar-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={passwordConfirmacion}
            onChange={(event) => setPasswordConfirmacion(event.target.value)}
            required
          />

          <button
            type="submit"
            disabled={guardandoPassword || profesionales.length === 0}
          >
            {guardandoPassword ? "Guardando..." : "Cambiar contraseña"}
          </button>
          {passwordMensaje && <p role="status">{passwordMensaje}</p>}
        </form>
      </section>
    </main>
  );
}
