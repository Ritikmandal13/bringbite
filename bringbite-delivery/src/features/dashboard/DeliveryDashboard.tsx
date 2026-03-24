import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleAvailability, fetchSummary, fetchActiveTask, fetchOrderHistory } from '../../store/slices/riderSlice';
import OnlineStatusCard from './components/OnlineStatusCard';
import ActiveMissionCard from './components/ActiveMissionCard';
import TodayStatsCard from './components/TodayStatsCard';
import RecentDeliveriesList from './components/RecentDeliveriesList';

const DeliveryDashboard = () => {
    const dispatch = useAppDispatch();
    const { isOnline, stats, earnings, currentTask, orderHistory, isLoading, error } = useAppSelector((state) => state.rider);
    const { user } = useAppSelector((state) => state.auth);

    useEffect(() => {
        dispatch(fetchSummary());
        dispatch(fetchActiveTask());
        dispatch(fetchOrderHistory());
    }, [dispatch]);

    const handleToggleOnline = () => {
        dispatch(toggleAvailability());
    };

    const todayStats = {
        earnings: earnings.today,
        deliveries: earnings.todayDeliveries,
        hours: 0,
        rating: stats.rating || 0
    };

    // Map backend order history to what RecentDeliveriesList expects
    const recentDeliveries = orderHistory.slice(0, 5).map((order: any) => ({
        id: order.id,
        restaurant: order.restaurant?.businessName || 'Restaurant',
        customer: order.customerName || 'Customer',
        amount: order.deliveryEarningAmount || 40,
        time: order.deliveredAt
            ? new Date(order.deliveredAt).toLocaleString('en-IN', {
                  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
              })
            : 'N/A',
        status: order.deliveryStatus,
    }));

    return (
        <div className="space-y-6">
            <div className="mb-2">
                <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.fullName || 'Rider'}</h1>
                <p className="text-slate-500 text-sm">You are {isOnline ? 'Online' : 'Offline'}</p>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-bold">
                    <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
                        <span className="text-lg">!</span>
                    </div>
                    {error}
                </div>
            )}

            <OnlineStatusCard
                isOnline={isOnline}
                onToggle={handleToggleOnline}
                isLoading={isLoading}
            />
            {currentTask && (
                <ActiveMissionCard mission={{
                    id: currentTask.id,
                    restaurant: currentTask?.restaurant?.businessName || 'Restaurant',
                    customer: currentTask?.customerName || 'Customer',
                    distance: 'N/A',
                    timeLeft: 'Pending',
                    status: currentTask?.deliveryStatus === 'ASSIGNED' ? 'pickup' : 'delivery'
                }} />
            )}

            <TodayStatsCard stats={todayStats} />

            <RecentDeliveriesList deliveries={recentDeliveries} />
        </div>
    );
};

export default DeliveryDashboard;
