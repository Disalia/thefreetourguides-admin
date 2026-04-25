import { useEffect, useState } from "react";
import { getCities } from "../../providers/apis.providers";
import type { City } from "../../types/api.types";
import OTSelect from "../common/OTSelect";

const OTCitySelector = ({ onChange, value, style }: { 
  onChange: (value: number) => void; 
  value?: number; 
  style?: React.CSSProperties; 
}) => {
    const [ciudades, setCiudades] = useState<City[]>([]);

    useEffect(() => {
        const cargarData = async () => {
            try {
                const cities = await getCities();
                setCiudades(cities);
                if (value === undefined && cities.length > 0) {
                    onChange(cities[0].CityID);
                }
            } catch (error) {
                console.error("Error loading cities:", error);
            }
        }
        cargarData();
    }, [onChange, value]);

    return (
        <OTSelect 
          value={value !== undefined ? value : ciudades.length ? ciudades[0].CityID : undefined} 
          onChange={onChange} 
          style={style}
          placeholder="Cargando..."
        >
            {ciudades.map(c => (
                <OTSelect.Option key={c.CityID} value={c.CityID}>{c.CityName}</OTSelect.Option>
            ))}
        </OTSelect>
    );
}

export default OTCitySelector;