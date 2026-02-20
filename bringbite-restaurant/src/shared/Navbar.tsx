import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ platform = 'restaurant' }) => {
    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    <Link to="/" className="flex items-center">
                        <img src="/logo.svg" alt="BringBite" className="h-8" />
                    </Link>
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-semibold text-gray-700">Restaurant Portal</span>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
