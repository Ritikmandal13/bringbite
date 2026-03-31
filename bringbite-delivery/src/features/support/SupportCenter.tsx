import { motion } from 'framer-motion';
import { 
  Phone, Mail, MessageCircle, HelpCircle, 
  FileText, AlertCircle, Clock, MapPin,
  ChevronRight, ExternalLink
} from 'lucide-react';
import Button from '../../shared/Button';

const SupportCenter = () => {
  const emergencyContacts = [
    { label: 'Emergency Helpline', number: '1800-123-4567', available: '24/7' },
    { label: 'Technical Support', number: '1800-765-4321', available: '9 AM - 9 PM' },
    { label: 'Payment Issues', number: '1800-555-8888', available: '9 AM - 6 PM' },
  ];

  const faqs = [
    {
      question: 'How do I update my bank details?',
      answer: 'Go to Profile > Bank Details and click on "Edit Bank Details". Enter your new account information and submit for verification.'
    },
    {
      question: 'When will I receive my payout?',
      answer: 'Payouts are processed within 2-3 business days after your request. The amount will be credited to your registered bank account.'
    },
    {
      question: 'What should I do if customer is not available?',
      answer: 'Try calling the customer 2-3 times. If they don\'t respond, wait for 10 minutes at the location. Then contact support for further instructions.'
    },
    {
      question: 'How is my delivery earning calculated?',
      answer: 'Base fare + Distance charge + Peak hour bonus (if applicable) + Tips (if any) = Your total earning per delivery.'
    },
    {
      question: 'Can I reject an order after accepting?',
      answer: 'Rejecting orders after acceptance affects your rating. Only reject in genuine emergencies and contact support immediately.'
    },
    {
      question: 'What documents do I need to update?',
      answer: 'Keep your Driving License, Vehicle RC, and Insurance documents updated. Upload new documents before expiry to avoid account suspension.'
    },
  ];

  const quickLinks = [
    { icon: FileText, label: 'Terms & Conditions', href: '#' },
    { icon: FileText, label: 'Privacy Policy', href: '#' },
    { icon: FileText, label: 'Delivery Guidelines', href: '#' },
    { icon: FileText, label: 'Safety Tips', href: '#' },
  ];

  const hubLocations = [
    { name: 'Central Hub', address: 'Connaught Place, New Delhi', timing: '24/7' },
    { name: 'South Delhi Hub', address: 'Saket, New Delhi', timing: '8 AM - 10 PM' },
    { name: 'Gurgaon Hub', address: 'Cyber City, Gurgaon', timing: '8 AM - 10 PM' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 mb-1">Support Center</h1>
        <p className="text-slate-500 text-sm">Get help and find answers to your questions</p>
      </div>

      {/* Emergency Contacts */}
      <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-3xl p-6 text-white shadow-xl shadow-red-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            <Phone size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold">Emergency Contacts</h2>
            <p className="text-red-100 text-sm">Available 24/7 for urgent assistance</p>
          </div>
        </div>

        <div className="space-y-3">
          {emergencyContacts.map((contact, index) => (
            <motion.a
              key={index}
              href={`tel:${contact.number}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="block bg-white/10 backdrop-blur-sm rounded-2xl p-4 hover:bg-white/20 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-white mb-1">{contact.label}</p>
                  <p className="text-2xl font-black">{contact.number}</p>
                  <p className="text-red-100 text-xs mt-1 flex items-center gap-1">
                    <Clock size={12} />
                    {contact.available}
                  </p>
                </div>
                <Phone size={24} className="text-white/80" />
              </div>
            </motion.a>
          ))}
        </div>
      </div>

      {/* Contact Options */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.a
          href="mailto:support@bringbite.com"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-shadow"
        >
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-3">
            <Mail className="text-blue-600" size={24} />
          </div>
          <h3 className="font-bold text-slate-900 mb-1">Email Support</h3>
          <p className="text-slate-500 text-sm mb-2">support@bringbite.com</p>
          <p className="text-xs text-slate-400">Response within 24 hours</p>
        </motion.a>

        <motion.button
          onClick={() => alert('Chat feature coming soon!')}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-shadow text-left"
        >
          <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-3">
            <MessageCircle className="text-emerald-600" size={24} />
          </div>
          <h3 className="font-bold text-slate-900 mb-1">Live Chat</h3>
          <p className="text-slate-500 text-sm mb-2">Chat with support team</p>
          <p className="text-xs text-slate-400">Available 9 AM - 9 PM</p>
        </motion.button>

        <motion.button
          onClick={() => alert('WhatsApp support coming soon!')}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-shadow text-left"
        >
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-3">
            <MessageCircle className="text-green-600" size={24} />
          </div>
          <h3 className="font-bold text-slate-900 mb-1">WhatsApp</h3>
          <p className="text-slate-500 text-sm mb-2">+91 98765 43210</p>
          <p className="text-xs text-slate-400">Quick responses</p>
        </motion.button>
      </div>

      {/* FAQs */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="p-5 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <HelpCircle className="text-purple-600" size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Frequently Asked Questions</h2>
              <p className="text-slate-500 text-sm">Find quick answers to common questions</p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {faqs.map((faq, index) => (
            <details key={index} className="group">
              <summary className="p-5 cursor-pointer hover:bg-slate-50 transition-colors flex items-center justify-between">
                <span className="font-semibold text-slate-900 pr-4">{faq.question}</span>
                <ChevronRight className="text-slate-400 group-open:rotate-90 transition-transform shrink-0" size={20} />
              </summary>
              <div className="px-5 pb-5 text-slate-600 text-sm leading-relaxed">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>

      {/* Hub Locations */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="p-5 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
              <MapPin className="text-orange-600" size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">BringBite Hubs</h2>
              <p className="text-slate-500 text-sm">Visit us for cash deposits and support</p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {hubLocations.map((hub, index) => (
            <div key={index} className="p-5 hover:bg-slate-50 transition-colors">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 mb-1">{hub.name}</h3>
                  <p className="text-slate-600 text-sm mb-2">{hub.address}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock size={12} />
                    {hub.timing}
                  </p>
                </div>
                <button className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center hover:bg-slate-200 transition-colors">
                  <ExternalLink size={18} className="text-slate-600" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Links */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h3 className="font-bold text-slate-900 mb-4">Quick Links</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {quickLinks.map((link, index) => (
            <a
              key={index}
              href={link.href}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group"
            >
              <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center group-hover:bg-slate-200 transition-colors">
                <link.icon size={18} className="text-slate-600" />
              </div>
              <span className="text-sm font-medium text-slate-900 flex-1">{link.label}</span>
              <ChevronRight size={16} className="text-slate-400" />
            </a>
          ))}
        </div>
      </div>

      {/* Important Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
            <AlertCircle className="text-amber-600" size={20} />
          </div>
          <div className="text-sm text-amber-900">
            <p className="font-bold mb-2">Important Information</p>
            <ul className="space-y-1 text-amber-800">
              <li>• Never share your OTP or password with anyone</li>
              <li>• Report suspicious orders immediately to support</li>
              <li>• Keep your app updated for best performance</li>
              <li>• Follow traffic rules and safety guidelines</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportCenter;
