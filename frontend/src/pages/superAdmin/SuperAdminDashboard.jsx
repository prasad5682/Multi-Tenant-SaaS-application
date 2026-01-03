import { useEffect, useState } from "react";
import api from "../../api/api";
import "../../styles/dark-theme.css";

const SuperAdminDashboard = () => {
  const [tenants, setTenants] = useState([]);

  useEffect(() => {
    api.get("/super-admin/tenants").then(res => {
      setTenants(res.data.data);
    });
  }, []);

  const openTenant = (sub) => {
    window.open(`http://${sub}.localhost:3000`, "_blank");
  };

  return (
    <div className="page">
      <div className="container">
        <h2>Super Admin Dashboard</h2>

        {tenants.map(t => (
          <div className="card" key={t.id} style={{ marginTop: 16 }}>
            <h3>{t.name}</h3>

            <p
              className="domain"
              onClick={() => openTenant(t.subdomain)}
            >
              {t.subdomain}.yourapp.com
            </p>

            <p>Status: {t.status}</p>
            <p>Plan: {t.subscription_plan}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
