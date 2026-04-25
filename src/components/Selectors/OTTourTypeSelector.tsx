import { useEffect } from "react";
import OTSelect from "../common/OTSelect";

interface TourTypes {
    FREETOUR: number;
    GENERIC_PAID: number;
}

interface TourTypesText {
    [key: number]: string;
}

const Tour = {
    Types: {
        FREETOUR: 0,
        GENERIC_PAID: 1,
    } as TourTypes,
    
    TypesText: {
        0: 'FreeTour',
        1: 'De Pago (Genérico)',
    } as TourTypesText
};

const OTTourTypeSelector = ({ onChange, value, style }: { 
  onChange: (value: number) => void; 
  value?: number; 
  style?: React.CSSProperties; 
}) => {
    useEffect(() => {
        if (value === undefined) onChange(Tour.Types.FREETOUR);
    }, [onChange, value]);

    return (
        <OTSelect 
          value={value !== undefined ? value : Tour.Types.FREETOUR} 
          onChange={onChange} 
          style={style}
        >
            {Object.values(Tour.Types).map((k: number) => (
                <OTSelect.Option value={k} key={'tT-' + k}>{Tour.TypesText[k]}</OTSelect.Option>
            ))}
        </OTSelect>
    );
};

export default OTTourTypeSelector;
export { Tour };