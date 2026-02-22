import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleOnlineStatus } from '../../store/slices/riderSlice';
import OnlineStatusCard from './components/OnlineStatusCard';
import ActiveMissionCard from './components/ActiveMissionCard';
import TodayStatsCard from './components/TodayStatsCard';
import RecentDeliveriesList from './components/RecentDeliveriesList';

const DeliveryDashboard = () => {
    const dispatch = useAppDispatch();
    const isOnline = useAppSelector((state) => state.rider.isOnline);
    
    const [activeMission] = useState({
        restaurant: 'Burger King',
        customer: 'Rohan Sharma',
        distance: '1.2 km',
        timeLeft: '8:45',
        status: 'pickup'
    });

    const todayStats = {
        earnings: 1240,
        deliveries: 14,
        hours: 6.5,
        rating: 4.9
    };

    const recentDeliveries = [
        { id: 'DEL1234', restaurant: 'Burger King', customer: 'Rohan S.', amount: 85, time: '12 mins ago', status: 'completed' },
        { id: 'DEL1235', restaurant: 'Pizza Hut', customer: 'Priya M.', amount: 95, time: '28 mins ago', status: 'completed' },
        { id: 'DEL1236', restaurant: 'KFC', customer: 'Amit K.', amount: 75, time: '45 mins ago', status: 'completed' }
    ];

    const handleToggleOnline = () => {
        dispatch(toggleOnlineStatus());
    };

    return (
        <div className="space-y-6">
            <OnlineStatusCard isOnline={isOnline} onToggle={handleToggleOnline} />
            {isOnline && <ActiveMissionCard mission={activeMission} />}
            <TodayStatsCard stats={todayStats} />
            <RecentDeliveriesList deliveries={recentDeliveries} />
        </div>
    );
};

export default DeliveryDashboard;
