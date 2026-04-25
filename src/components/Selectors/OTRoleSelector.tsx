import { useEffect, useState } from "react";
import { getRoles } from "../../providers/roles.providers";
import type { Role } from "../../types/api.types";
import OTSelect from "../common/OTSelect";

const OTRoleSelector = ({ onChange, value, style }: { 
  onChange: (value: number) => void; 
  value?: number; 
  style?: React.CSSProperties; 
  name?: string;
}) => {
    const [roles, setRoles] = useState<Role[]>([]);

    useEffect(() => {
        const cargarData = async () => {
            try {
                const r = await getRoles();
                setRoles(r);
                if (value === undefined && r.length > 0) {
                    onChange(r[0].RoleID);
                }
            } catch (error) {
                console.error("Error loading roles:", error);
            }
        }
        cargarData();
    }, [onChange, value]);

    return (
        <OTSelect 
          value={value !== undefined ? value : roles.length ? roles[0].RoleID : undefined} 
          onChange={onChange} 
          style={style} 
          placeholder="Cargando..."
        >
            {roles.map(l => (
                <OTSelect.Option key={l.RoleID} value={l.RoleID}>{l.RoleName}</OTSelect.Option>
            ))}
        </OTSelect>
    );
}

export default OTRoleSelector;