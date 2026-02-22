import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Bell, HelpCircle, FileText, ExternalLink, Camera, ShieldCheck, Bike, ChevronRight, LogOut, CreditCard
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../shared/Button';

const DeliveryProfile = () => {
    const [riderInfo] = useState({
        name: 'Rohan Sharma',
        id: 'RID-98234',
        email: 'rohan.s@bringbite.com',
        phone: '+91 98765 43210',
        joined: 'Jan 2024',
        rating: 4.9,
        deliveries: 1240,
        vehicle: {
            type: 'Electric Scooter',
            number: 'HR 26 DQ 4567',
            status: 'Verified'
        }
    });

    const menuItems = [
        { label: 'Bank Account & Payouts', icon: CreditCard, color: 'emerald', path: '#' },
        { label: 'Identity & Documents', icon: FileText, color: 'blue', path: '#' },
        { label: 'Rider Onboarding Page', icon: ExternalLink, color: 'orange', path: '/drive-with-us' },
        { label: 'Notification Settings', icon: Bell, color: 'orange', path: '#' },
        { label: 'Security & PIN', icon: ShieldCheck, color: 'purple', path: '#' },
        { label: 'Support & Help Center', icon: HelpCircle, color: 'slate', path: '#' }
    ];

    return (
        <div className="space-y-6">
            {/* Profile Header */}
            <div className="relative pt-12 pb-6 px-4 bg-white rounded-3xl border border-slate-200 shadow-sm text-center">
                <div className="relative inline-block mb-4">
                    <div className="w-24 h-24 bg-primary rounded-[2.5rem] flex items-center justify-center border-4 border-white shadow-lg overflow-hidden">
                        <span className="text-3xl font-black text-white uppercase tracking-tighter">
                            {riderInfo.name.split(' ').map(n => n[0]).join('')}
                        </span>
                    </div>
                    <button className="absolute bottom-0 right-0 w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white border-2 border-white shadow-lg">
                        <Camera size={14} />
                    </button>
                    <div className="absolute -top-3 -right-3 px-3 py-1 bg-emerald-500 text-white text-[10px] font-bold rounded-full border-2 border-white flex items-center gap-1 shadow-sm">
                        <ShieldCheck size={10} />
                        Verified
                    </div>
                </div>

                <h2 className="text-2xl font-semibold text-slate-900 mb-1">{riderInfo.name}</h2>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-4">ID: {riderInfo.id}</p>

                <div className="flex items-center justify-center gap-4 sm:gap-8 border-t border-slate-100 mt-6 pt-6">
                    <div>
                        <p className="text-base sm:text-lg font-semibold text-slate-900">{riderInfo.deliveries}</p>
                        <p className="text-slate-400 text-[8px] sm:text-[10px] font-bold uppercase tracking-widest">Orders</p>
                    </div>
                    <div className="w-px h-8 bg-slate-200" />
                    <div>
                        <p className="text-base sm:text-lg font-semibold text-slate-900">4.9</p>
                        <p className="text-slate-400 text-[8px] sm:text-[10px] font-bold uppercase tracking-widest">Rating</p>
                    </div>
                    <div className="w-px h-8 bg-slate-200" />
                    <div>
                        <p className="text-base sm:text-lg font-semibold text-slate-900">{riderInfo.joined}</p>
                        <p className="text-slate-400 text-[8px] sm:text-[10px] font-bold uppercase tracking-widest">Joined</p>
                    </div>
                </div>
            </div>

            {/* Vehicle Info */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-900 text-sm">Vehicle Information</h3>
                    <button className="text-primary text-[10px] font-black uppercase tracking-widest">Edit</button>
                </div>
                <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                        <Bike size={24} />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-semibold text-slate-900 text-sm">{riderInfo.vehicle.type}</h4>
                        <p className="text-slate-500 text-xs font-mono">{riderInfo.vehicle.number}</p>
                    </div>
                    <div className="text-right">
                        <span className="text-[10px] font-bold uppercase text-emerald-600 bg-emerald-100 px-2 py-1 rounded-lg">
                            {riderInfo.vehicle.status}
                        </span>
                    </div>
                </div>
            </div>

            {/* Account Menu */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {menuItems.map((item, idx) => (
                    <Link
                        key={item.label}
                        to={item.path}
                        className={`w-full flex items-center gap-4 p-5 hover:bg-slate-50 transition-colors ${idx !== menuItems.length - 1 ? 'border-b border-slate-100' : ''
                            }`}
                    >
                        <div className={`w-10 h-10 bg-${item.color}-50 rounded-xl flex items-center justify-center text-${item.color}-600`}>
                            <item.icon size={20} />
                        </div>
                        <span className="flex-1 text-left font-semibold text-slate-700 text-sm">{item.label}</span>
                        <ChevronRight className="text-slate-300" size={18} />
                    </Link>
                ))}
            </div>

            {/* Logout */}
            <Button
                variant="secondary"
                fullWidth
                className="py-4 rounded-2xl text-rose-500 bg-white border-2 border-rose-50 group hover:bg-rose-50 hover:border-rose-100 transition-all"
            >
                <LogOut className="mr-2 group-hover:-translate-x-1 transition-transform" size={18} />
                Logout Account
            </Button>

            {/* Version */}
            <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] pt-4">
                BringBite Partner v2.4.0
            </p>
        </div>
    );
};

export default DeliveryProfile;
