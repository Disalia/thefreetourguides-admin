import { useEffect, useState } from "react";
import { getProviders } from "../../providers/apis.providers";
import type { Provider } from "../../types/api.types";
import OTSelect from "../common/OTSelect";

const OTProviderSelector = ({ onChange, value, style }: { 
  onChange: (value: number) => void; 
  value?: number; 
  style?: React.CSSProperties; 
}) => {
    const [providers, setProviders] = useState<Provider[]>([]);

    useEffect(() => {
        const cargarData = async () => {
            try {
                const p = await getProviders();
                setProviders(p);
                if (value === undefined && p.length > 0) {
                    onChange(p[0].ProvID);
                }
            } catch (error) {
                console.error("Error loading providers:", error);
            }
        }
        cargarData();
    }, [onChange, value]);

    return (
        <OTSelect 
          value={value !== undefined ? value : providers.length ? providers[0].ProvID : undefined} 
          onChange={onChange} 
          style={style}
          placeholder="Cargando..."
        >
            {providers.map(l => (
                <OTSelect.Option key={l.ProvID} value={l.ProvID}>{l.ProvName}</OTSelect.Option>
            ))}
        </OTSelect>
    );
}

export default OTProviderSelector;