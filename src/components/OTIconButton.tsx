import React from 'react';
import { Tooltip } from 'antd';

interface OTIconButtonProps {
  onClick?: () => void;
  fontSize?: number;
  tooltip?: string | false;
  color?: string;
  children: React.ReactNode;
}

const OTIconButton: React.FC<OTIconButtonProps> = ({ 
  onClick, 
  fontSize = 16, 
  tooltip = false, 
  color, 
  children 
}) => {
  const iconButton = (
    <div 
      style={{
        paddingRight: 5,
        paddingLeft: 5,
        cursor: 'pointer', 
        display: 'inline',
        fontSize, 
        color
      }} 
      onClick={onClick}
    >
      {children}
    </div>
  );

  return tooltip !== false ? (
    <Tooltip placement="top" title={tooltip}>
      {iconButton}
    </Tooltip>
  ) : iconButton;
};

export default OTIconButton;