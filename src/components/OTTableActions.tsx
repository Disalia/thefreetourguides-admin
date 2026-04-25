import React from 'react';
import { 
  ApiOutlined, 
  CalendarOutlined, 
  CheckOutlined, 
  DeleteOutlined, 
  DesktopOutlined, 
  DollarOutlined, 
  EditOutlined, 
  GlobalOutlined, 
  GroupOutlined, 
  InfoCircleOutlined, 
  LogoutOutlined, 
  MailOutlined, 
  ScheduleOutlined, 
  SettingOutlined, 
  ShoppingCartOutlined, 
  TeamOutlined 
} from '@ant-design/icons';
import { blue, red, yellow, grey, green, orange } from '@ant-design/colors';
import OTIconButton from './OTIconButton';

interface OTTableActionsProps {
  onTranslation?: (() => void) | false;
  onEdit?: (() => void) | false;
  onDelete?: (() => void) | false;
  onSettings?: (() => void) | false;
  onLogout?: (() => void) | false;
  onCalendar?: (() => void) | false;
  onPrice?: (() => void) | false;
  onCart?: (() => void) | false;
  onEmail?: (() => void) | false;
  onInfo?: (() => void) | false;
  onCheck?: (() => void) | false;
  onDesktop?: (() => void) | false;
  onCompany?: (() => void) | false;
  onPeople?: (() => void) | false;
  priceTooltip?: string;
  breakLineBeforeMoney?: boolean;
  onTours?: (() => void) | false;
  onAffiliate?: (() => void) | false;
}

const OTTableActions: React.FC<OTTableActionsProps> = ({ 
  onTranslation = false, 
  onEdit = false,
  onDelete = false, 
  onSettings = false, 
  onLogout = false,
  onCalendar = false, 
  onPrice = false, 
  onCart = false,
  onEmail = false, 
  onInfo = false, 
  onCheck = false,
  onDesktop = false, 
  onCompany = false, 
  onPeople = false,
  priceTooltip = 'Definir Precios',
  breakLineBeforeMoney = false,
  onTours = false, 
  onAffiliate = false
}) => {
  return (
    <>
      {onPeople
        ? <OTIconButton color={grey[6]} tooltip={'Asistentes Enumerativos'} onClick={onPeople}><TeamOutlined /></OTIconButton>
        : null
      }
      {onCart
        ? <OTIconButton color={blue[6]} tooltip={'Contenido Compra'} onClick={onCart}><ShoppingCartOutlined /></OTIconButton>
        : null
      }
      {onAffiliate
        ? <OTIconButton color={orange[6]} tooltip={'Afiliados'} onClick={onAffiliate}><ApiOutlined /></OTIconButton>
        : null
      }
      {onCompany
        ? <OTIconButton color={grey[6]} tooltip={'Proveedores'} onClick={onCompany}><GroupOutlined /></OTIconButton>
        : null
      }
      {onDesktop
        ? <OTIconButton color={blue[6]} tooltip={'Roles'} onClick={onDesktop}><DesktopOutlined /></OTIconButton>
        : null
      }
      {onEmail
        ? <OTIconButton color={orange[6]} tooltip={"(Re)Enviar Correo Electrónico Reserva"} onClick={onEmail}><MailOutlined /></OTIconButton>
        : null
      }
      {onTranslation
        ? <OTIconButton color={blue[6]} tooltip={'Definir Traducciones'} onClick={onTranslation}><GlobalOutlined /></OTIconButton>
        : null
      }
      {onCalendar
        ? <OTIconButton color={blue[6]} tooltip={'Definir Horas'} onClick={onCalendar}><CalendarOutlined /></OTIconButton>
        : null
      }
      {breakLineBeforeMoney ? <br /> : null}
      {onPrice
        ? <OTIconButton color={green[6]} tooltip={priceTooltip} onClick={onPrice}><DollarOutlined /></OTIconButton>
        : null
      }
      {onCheck
        ? <OTIconButton color={green[6]} tooltip={'Aprobar'} onClick={onCheck}><CheckOutlined /></OTIconButton>
        : null
      }
      {onSettings
        ? <OTIconButton color={grey[6]} tooltip={'Definir Configuraciones Internas'} onClick={onSettings}><SettingOutlined /></OTIconButton>
        : null
      }
      {onTours
        ? <OTIconButton color={blue[6]} tooltip={'Definir Tours Autorizados'} onClick={onTours} ><ScheduleOutlined /></OTIconButton>
        : null
      }
      {onEdit
        ? <OTIconButton color={yellow[6]} onClick={onEdit} ><EditOutlined /></OTIconButton>
        : null
      }
      {onLogout
        ? <OTIconButton color={red[6]} tooltip={'Cerrar Todas Las Sesiones'} onClick={onLogout}><LogoutOutlined /></OTIconButton>
        : null
      }
      {onDelete
        ? <OTIconButton color={red[6]} onClick={onDelete} ><DeleteOutlined /></OTIconButton>
        : null
      }
      {onInfo
        ? <OTIconButton color={blue[6]} tooltip={'Información'} onClick={onInfo} ><InfoCircleOutlined /></OTIconButton>
        : null
      }
    </>
  );
};

export default OTTableActions;