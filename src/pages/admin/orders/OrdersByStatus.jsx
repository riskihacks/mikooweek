import OrdersView from '../../../components/admin/OrdersView'

const OrdersByStatus = ({ status }) => <OrdersView title={status} status={status} />

export default OrdersByStatus
