import { useEffect } from "react";
import { queryLimits } from "../../constants/queryLimits.constants";
import OTSelect from "../common/OTSelect";

const OTLimitSelector = ({ onChange, value, style }: { 
  onChange: (value: number) => void; 
  value?: number; 
  style?: React.CSSProperties; 
  name?: string;
}) => {
    useEffect(() => {
        if (value === undefined) onChange(queryLimits[0]);
    }, [onChange, value]);

    return (
        <OTSelect 
          value={value !== undefined ? value : queryLimits[0]} 
          onChange={onChange} 
          style={style} 
        >
            {queryLimits.map(l => (
                <OTSelect.Option key={l} value={l}>{l}</OTSelect.Option>
            ))}
        </OTSelect>
    );
}

export default OTLimitSelector;