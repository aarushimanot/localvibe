import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { getEvent, toggleRSVP, getRSVPStatus } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import Link from 'next/link';
import {
  FiCalendar, FiMapPin, FiUser, FiMail, FiUsers,
  FiShare2, FiArrowLeft, FiCheck, FiClock, FiTag
} from 'react-icons/fi';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const CATEGORY_COLORS = {
  'College Events': 'bg-blue-100 text-blue-700',
  'Workshops': 'bg-green-100 text-green-700',
  'Cultural Events': 'bg-purple-100 text-purple-700',
  'Tech Meetups': 'bg-cyan-100 text-cyan-700',
  'Art & Music': 'bg-pink-100 text-pink-700',
  'Community Programs': 'bg-orange-100 text-orange-700',
};

export default function EventDetailsPage() {
  const router = useRouter();
  const { id } = router.query;
  const { isAuth } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rsvped, setRsvped] = useState(false);
  const [rsvpLoading, setRsvpLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    getEvent(id)
      .then(res => setEvent(res.data.event))
      .catch(() => toast.error('Failed to load event'))
      .finally(() => setLoading(false));

    if (isAuth) {
      getRSVPStatus(id)
        .then(res => setRsvped(res.data.rsvped))
        .catch(() => {});
    }
  }, [id, isAuth]);

  const handleRSVP = async () => {
    if (!isAuth) { router.push('/login'); return; }
    setRsvpLoading(true);
    try {
      const res = await toggleRSVP(id);
      setRsvped(res.data.rsvped);
      setEvent(prev => ({
        ...prev,
        rsvpCount: prev.rsvpCount + (res.data.rsvped ? 1 : -1)
      }));
      toast.success(res.data.message);
    } catch {
      toast.error('Failed to update RSVP');
    } finally {
      setRsvpLoading(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: event.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-12 h-12 spinner" />
    </div>
  );

  if (!event) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <div className="text-5xl">😔</div>
      <h2 className="text-xl font-semibold">Event not found</h2>
      <Link href="/events" className="btn-primary">Browse Events</Link>
    </div>
  );

  const imageUrl = event.image
    ? (event.image.startsWith('http') ? event.image : `${API_URL}${event.image}`)
    : `https://picsum.photos/seed/${event._id}/900/400`;

  const catColor = CATEGORY_COLORS[event.category] || 'bg-gray-100 text-gray-700';

  return (
    <>
      <Head>
        <title>{event.title} – LocalVibe</title>
      </Head>

      <div className="pt-6 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Back */}
          <button onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 mb-6 transition-colors text-sm font-medium">
            <FiArrowLeft /> Back to Events
          </button>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left / Main */}
            <div className="lg:col-span-2 space-y-6">
              {/* Image */}
              <div className="event-img-wrap card">
                <img src={imageUrl} alt={event.title}
                  className="w-full h-72 sm:h-96 object-cover"
                  onError={e => { e.target.src = `https://picsum.photos/seed/${event._id}/900/400`; }}
                />
              </div>

              {/* Event Info */}
              <div className="card p-6 sm:p-8">
                <div className="flex flex-wrap gap-3 items-center mb-4">
                  <span className={`badge ${catColor}`}><FiTag className="mr-1" />{event.category}</span>
                </div>

                <h1 className="font-heading text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
                  {event.title}
                </h1>

                <div className="grid sm:grid-cols-2 gap-4 mb-8">
                  <InfoItem icon={FiCalendar} color="text-blue-500" label="Date">
                    {format(new Date(event.date), 'EEEE, MMMM dd, yyyy')}
                  </InfoItem>
                  <InfoItem icon={FiClock} color="text-purple-500" label="Time">
                    {event.time}
                  </InfoItem>
                  <InfoItem icon={FiMapPin} color="text-red-500" label="Location">
                    {event.location}
                  </InfoItem>
                  <InfoItem icon={FiUsers} color="text-green-500" label="Attending">
                    {event.rsvpCount || 0} people RSVPed
                  </InfoItem>
                  <InfoItem icon={FiUser} color="text-orange-500" label="Organizer">
                    {event.organizerName}
                  </InfoItem>
                  <InfoItem icon={FiMail} color="text-cyan-500" label="Contact">
                    <a href={`mailto:${event.contactEmail}`} className="text-blue-600 dark:text-blue-400 hover:underline">
                      {event.contactEmail}
                    </a>
                  </InfoItem>
                </div>

                <div>
                  <h2 className="font-heading text-xl font-semibold text-gray-900 dark:text-white mb-3">About This Event</h2>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                    {event.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="space-y-4">
              {/* RSVP Card */}
              <div className="card p-6 sticky top-20">
                <h3 className="font-heading font-semibold text-lg text-gray-900 dark:text-white mb-2">
                  {rsvped ? '✅ You\'re Going!' : 'Secure Your Spot'}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">
                  {rsvped
                    ? 'You have RSVPed for this event. Cancel anytime.'
                    : `${event.rsvpCount || 0} people are already attending. Join them!`}
                </p>

                <button
                  onClick={handleRSVP}
                  disabled={rsvpLoading}
                  className={`w-full flex items-center justify-center gap-2 font-semibold py-3 rounded-xl transition-all duration-200 ${
                    rsvped
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400 border border-green-200 dark:border-green-800'
                      : 'btn-primary'
                  }`}>
                  {rsvpLoading ? (
                    <div className="w-5 h-5 spinner" />
                  ) : rsvped ? (
                    <><FiCheck /> RSVPed (Click to cancel)</>
                  ) : (
                    <>RSVP Now →</>
                  )}
                </button>

                {!isAuth && (
                  <p className="text-xs text-gray-400 text-center mt-3">
                    <Link href="/login" className="text-blue-500 hover:underline">Login</Link> to RSVP
                  </p>
                )}

                <button onClick={handleShare}
                  className="w-full flex items-center justify-center gap-2 mt-3 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium py-3 rounded-xl transition-all">
                  <FiShare2 /> Share Event
                </button>
              </div>

              {/* Date Card */}
              <div className="card p-6">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <FiCalendar className="text-blue-500" /> Event Schedule
                </h4>
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-center">
                  <div className="text-3xl font-heading font-bold text-blue-600 dark:text-blue-400">
                    {format(new Date(event.date), 'dd')}
                  </div>
                  <div className="text-blue-600 dark:text-blue-400 font-semibold">
                    {format(new Date(event.date), 'MMMM yyyy')}
                  </div>
                  <div className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                    {event.time}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function InfoItem({ icon: Icon, color, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <div className={`mt-0.5 ${color}`}><Icon /></div>
      <div>
        <div className="text-xs text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wide">{label}</div>
        <div className="text-gray-800 dark:text-gray-200 text-sm font-medium mt-0.5">{children}</div>
      </div>
    </div>
  );
}
