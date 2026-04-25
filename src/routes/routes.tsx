import type { RouteObject } from 'react-router';
import LoginPage from '../pages/LoginPage';
import Logout from '../pages/Logout';
import Dashboard from '../pages/Dashboard';
import PageNotFound from '../pages/PageNotFound';
import ProtectedRoute from '../components/ProtectedRoute';
import PageNotAllowed403 from '../pages/PageNotAllowed403';
import OTAdminMainView from '../components/OTAdminMainView';

// Lazy load page components
import Ciudades from '../pages/Ciudades';
import CiudadForm from '../pages/Ciudades/CiudadForm';
import Idiomas from '../pages/Idiomas';
import Paises from '../pages/Paises';
import Proveedores from '../pages/Proveedores';
import PaisForm from '../pages/Paises/PaisForm';
import PaisI18n from '../pages/Paises/PaisI18n';
import PaisI18nForm from '../pages/Paises/PaisI18nForm';
import CiudadI18n from '../pages/Ciudades/CiudadI18n';
import CiudadI18nForm from '../pages/Ciudades/CiudadI18nForm';
import Tours from '../pages/Tours';
import TourForm from '../pages/Tours/TourForm';
import TourI18n from '../pages/Tours/TourI18n';
import TourI18nForm from '../pages/Tours/TourI18nForm';
import TourSettings from '../pages/Tours/TourSettings';
import ItineraryForm from '../pages/Tours/Itinerary/ItineraryForm';
import ItineraryI18n from '../pages/Tours/Itinerary/ItineraryI18n';
import ItineraryI18nForm from '../pages/Tours/Itinerary/ItineraryI18nForm';
import GalleryForm from '../pages/Tours/Gallery/GalleryForm';
import DateForm from '../pages/Tours/Date/DateForm';
import ProveedorForm from '../pages/Proveedores/ProveedorForm';
import TourHours from '../pages/Tours/TourHours';
import HourForm from '../pages/Tours/Hour/HourForm';
import TourPrices from '../pages/Tours/TourPrices';
import PriceForm from '../pages/Tours/Price/PriceForm';
import Categories from '../pages/Categories';
import CategoryForm from '../pages/Categories/CategoryForm';
import CategoryI18n from '../pages/Categories/CategoryI18n';
import CategoryI18nForm from '../pages/Categories/CategoryI18nForm';
import CategoryTourForm from '../pages/Tours/Category/CategoryTourForm';
import Orders from '../pages/Orders';
import SeleccionarPasarLista from '../pages/SeleccionarPasarLista';
import PasarLista from '../pages/PasarLista/PasarLista';
import OrderForm from '../pages/Orders/OrderForm';
import ContentOrder from '../pages/Orders/ContentOrder';
import ContentOrderForm from '../pages/Orders/ContentOrderForm';
import Users from '../pages/Users';
import UserForm from '../pages/Users/UserForm';
import ContentOrders from '../pages/ContentOrders';
import OrderPaymentInfo from '../pages/Orders/OrderPaymentInfo';
import Reviews from '../pages/Reviews';
import ReviewForm from '../pages/Reviews/ReviewForm';
import Affiliates from '../pages/Affiliates';
import AffiliateForm from '../pages/Affiliates/AffiliateForm';
import CouponFormComponent from '../pages/Coupons/CouponForm';
import Coupons from '../pages/Coupons';
import CancelAsks from '../pages/CancelAsks';
import CancelAskForm from '../pages/CancelAsk/CancelAskForm';
import UserRoles from '../pages/Users/UserRoles';
import UserRoleForm from '../pages/Users/UserRoles/UserRoleForm';
import UserProviders from '../pages/Users/UserProviders';
import UserProviderForm from '../pages/Users/UserProviders/UserProviderForm';
import PlacesAvaiables from '../pages/PlacesAvailables';
import PlacesAvailableForm from '../pages/PlacesAvailables/PlacesAvailableForm';
import AssistantsContentOrder from '../pages/Orders/AssistantsContentOrder';
import AssistantContentOrderForm from '../pages/Orders/AssistantsContentOrder/AssistantContentOrderForm';
import Exports from '../pages/Exports';
import FavTours from '../pages/Stats/FavTours';
import ProviderTours from '../pages/Proveedores/ProviderTours';
import OrderDynamic from '../pages/Orders/OrderDynamic';
import UserAffiliateForm from '../pages/Users/UserAffiliates/UserAffiliateForm';
import UserAffiliates from '../pages/Users/UserAffiliates';
import DashboardAffiliate from '../pages/Dashboard/DashboardAffiliate';
import OrderSummary from '../pages/Orders/OrderSummary';

import { Role } from '../constants/roles';

// Define the route objects for React Router v7
const routes: RouteObject[] = [
  {
    path: '/',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <Dashboard />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/stats/favTours',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <FavTours />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/cancelAsks/:cancAskId',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CancelAskForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/cancelAsks',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CancelAsks />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/coupons/:coupId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CouponFormComponent editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/coupons/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CouponFormComponent />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/coupons',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <Coupons />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/affiliates/:affiId/info',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <DashboardAffiliate />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/affiliates/:affiId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <AffiliateForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/affiliates/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <AffiliateForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/affiliates',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <Affiliates />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/reviews/:reviTourId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <ReviewForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/reviews/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <ReviewForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/reviews',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <Reviews />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/contentOrders',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <ContentOrders />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/:ordeId/content/:contOrdeId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <ContentOrderForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/:ordeId/content/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <ContentOrderForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/:ordeId/content',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <ContentOrder />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/:ordeId/assistants/:assiContId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <AssistantContentOrderForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/:ordeId/assistants/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <AssistantContentOrderForm editing={false} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/:ordeId/assistants',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <AssistantsContentOrder />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/:ordeId/payment',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <OrderPaymentInfo />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/:ordeId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <OrderForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/:ordeId/info',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <OrderSummary />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/add/dynamic',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <OrderDynamic />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <OrderForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <Orders />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/rollcall/:hourTourId',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <PasarLista />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/rollcall',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <SeleccionarPasarLista />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/users/:userId/userProviders/:userProvId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <UserProviderForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/users/:userId/userProviders/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <UserProviderForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/users/:userId/userProviders',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <UserProviders />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/users/:userId/userAffiliates/:userAffiId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <UserAffiliateForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/users/:userId/userAffiliates/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <UserAffiliateForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/users/:userId/userAffiliates',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <UserAffiliates />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/users/:userId/userRoles/:userRoleId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <UserRoleForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/users/:userId/userRoles/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <UserRoleForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/users/:userId/userRoles',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <UserRoles />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/users/:userId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <UserForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/users/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <UserForm editing={false} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/users',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <Users />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/providers/:provId/providerTours',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <ProviderTours />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/providers/:provId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <ProveedorForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/providers/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <ProveedorForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/providers',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <Proveedores />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/countries/:counId/i18n/:counTranId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <PaisI18nForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/countries/:counId/i18n/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <PaisI18nForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/countries/:counId/i18n/',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <PaisI18n />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/countries/:counId/edit/',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <PaisForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/countries/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <PaisForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/countries',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <Paises />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/cities/:cityId/i18n/:cityTranId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CiudadI18nForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/cities/:cityId/i18n/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CiudadI18nForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/cities/:cityId/i18n',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CiudadI18n />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/cities/:cityId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CiudadForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/cities/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CiudadForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/cities',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <Ciudades />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/categories/:cateId/i18n/:cateTranId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CategoryI18nForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/categories/:cateId/i18n/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CategoryI18nForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/categories/:cateId/i18n',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CategoryI18n />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/categories/:cateId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CategoryForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/categories/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <CategoryForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/categories',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <Categories />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/categories/:cateTourId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <CategoryTourForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/categories/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <CategoryTourForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/i18n/:tourTranId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <TourI18nForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/i18n/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <TourI18nForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/itineraries/:itinTourId/i18n/:itinTranId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <ItineraryI18nForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/itineraries/:itinTourId/i18n/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <ItineraryI18nForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/itineraries/:itinTourId/i18n',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <ItineraryI18n />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/itineraries/:itinTourId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <ItineraryForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/itineraries/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <ItineraryForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/gallery/:gallTourId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <GalleryForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/gallery/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <GalleryForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/dates/:dateTourId/hours/:hourTourId/prices/:pricTourId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <PriceForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/dates/:dateTourId/hours/:hourTourId/prices/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <PriceForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/dates/:dateTourId/hours/:hourTourId/prices',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <TourPrices />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/dates/:dateTourId/hours/:hourTourId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <HourForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/dates/:dateTourId/hours/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <HourForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/dates/:dateTourId/hours/',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <TourHours />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/dates/:dateTourId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <DateForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/dates/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <DateForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/settings',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <TourSettings />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/i18n',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <TourI18n />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/:tourId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <TourForm editing={true} />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours/add',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <TourForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/tours',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <Tours />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/languages',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN]}>
        <OTAdminMainView>
          <Idiomas />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/placesAvailables',
    element: (
      <ProtectedRoute requiredRoles={[Role.PROVIDER]}>
        <OTAdminMainView>
          <PlacesAvaiables />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/placesAvailables/:hourTourId/edit',
    element: (
      <ProtectedRoute requiredRoles={[Role.PROVIDER]}>
        <OTAdminMainView>
          <PlacesAvailableForm />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/exports',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER]}>
        <OTAdminMainView>
          <Exports />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/logout',
    element: (
      <ProtectedRoute requiredRoles={[Role.ADMIN, Role.PROVIDER, Role.AFFILIATE]}>
        <OTAdminMainView>
          <Logout />
        </OTAdminMainView>
      </ProtectedRoute>
    ),
  },
  {
    path: '/403',
    element: <PageNotAllowed403 />,
  },
  {
    path: '*',
    element: <PageNotFound />,
  },
];

export default routes;