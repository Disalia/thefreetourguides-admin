import React, { useState } from 'react';
import { Input } from 'antd';
import { EyeInvisibleOutlined, EyeOutlined, LockOutlined } from '@ant-design/icons';

interface OTInputProps {
  name?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  value?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  style?: React.CSSProperties;
  isPassword?: boolean;
}

const OTInput: React.FC<OTInputProps> = ({ 
  name, 
  onChange, 
  placeholder, 
  value, 
  prefix, 
  suffix, 
  style, 
  isPassword = false 
}) => {
  const [show, setShow] = useState(true);

  const switchShow = () => setShow(!show);

  return (
    <Input 
      name={name} 
      onChange={onChange}
      value={value} 
      type={isPassword ? (show ? 'password' : 'text') : 'text'}
      placeholder={placeholder} 
      style={{ marginBottom: 10, ...style }}
      prefix={isPassword ? <LockOutlined /> : prefix}
      suffix={isPassword
        ? (show
          ? <EyeOutlined onClick={switchShow} />
          : <EyeInvisibleOutlined onClick={switchShow} />)
        : suffix
      }
    />
  );
};

export default OTInput;