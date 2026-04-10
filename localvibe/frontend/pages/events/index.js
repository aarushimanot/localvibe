import Head from 'next/head';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { getEvents } from '../../utils/api';
import EventCard from '../../components/EventCard';
import { FiSearch, FiFilter, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const CATEGORIES = ['All', 'College Events', 'Workshops', 'Cultural Events', 'Tech Meetups', 'Art & Music', 'Community Programs'];
const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Newest First' },
  { value: 'date-asc', label: 'Date: Soonest' },
  { value: 'date-desc', label: 'Date: Latest' },
  { value: 'popular', label: 'Most Popular' },
];

export default function EventsPage() {
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({
    search: '',
    category: 'All',
    date: '',
    location: '',
    sort: 'createdAt',
    page: 1,
  });

  // Sync filters from URL query
  useEffect(() => {
    if (!router.isReady) return;
    const { search = '', category = 'All', date = '', location = '', sort = 'createdAt', page = 1 } = router.query;
    setFilters({ search, category, date, location, sort, page: Number(page) });
  }, [router.isReady, router.query]);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters };
      if (params.category === 'All') delete params.category;
      const res = await getEvents(params);
      setEvents(res.data.events || []);
      setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const updateFilter = (key, value) => {
    const updated = { ...filters, [key]: value, page: 1 };
    setFilters(updated);
    const query = {};
    Object.entries(updated).forEach(([k, v]) => { if (v && v !== 'All') query[k] = v; });
    router.push({ pathname: '/events', query }, undefined, { shallow: true });
  };

  const changePage = (p) => {
    const updated = { ...filters, page: p };
    setFilters(updated);
    const query = {};
    Object.entries(updated).forEach(([k, v]) => { if (v && v !== 'All') query[k] = v; });
    router.push({ pathname: '/events', query }, undefined, { shallow: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <Head>
        <title>Browse Events – LocalVibe</title>
      </Head>

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-purple-700 pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-heading text-4xl font-bold text-white mb-2">Browse Events</h1>
          <p className="text-white/70">Discover {pagination.total} events happening around you</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Filters */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-md p-5 mb-8 border border-gray-100 dark:border-gray-800">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="relative lg:col-span-2">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search events..."
                value={filters.search}
                onChange={e => updateFilter('search', e.target.value)}
                className="input-field pl-10"
              />
            </div>

            {/* Category */}
            <select value={filters.category} onChange={e => updateFilter('category', e.target.value)} className="input-field">
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>

            {/* Date */}
            <input
              type="date"
              value={filters.date}
              onChange={e => updateFilter('date', e.target.value)}
              className="input-field"
            />

            {/* Sort */}
            <select value={filters.sort} onChange={e => updateFilter('sort', e.target.value)} className="input-field">
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {/* Location */}
          <div className="mt-4 flex gap-4">
            <input
              type="text"
              placeholder="Filter by location..."
              value={filters.location}
              onChange={e => updateFilter('location', e.target.value)}
              className="input-field max-w-xs"
            />
            <button onClick={() => {
              const reset = { search: '', category: 'All', date: '', location: '', sort: 'createdAt', page: 1 };
              setFilters(reset);
              router.push('/events', undefined, { shallow: true });
            }}
              className="text-sm text-gray-500 hover:text-red-500 transition-colors font-medium">
              Clear Filters
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => updateFilter('category', cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                filters.category === cat
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                  : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-blue-400 hover:text-blue-600'
              }`}>
              {cat}
            </button>
          ))}
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-48 bg-gray-200 dark:bg-gray-700" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No events found</h3>
            <p className="text-gray-500">Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map(event => (
                <div key={event._id} className="animate-fade-in">
                  <EventCard event={event} />
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-12">
                <button onClick={() => changePage(pagination.page - 1)} disabled={pagination.page <= 1}
                  className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                  <FiChevronLeft />
                </button>
                {[...Array(pagination.pages)].map((_, i) => {
                  const p = i + 1;
                  if (p === 1 || p === pagination.pages || Math.abs(p - pagination.page) <= 1)
                    return (
                      <button key={p} onClick={() => changePage(p)}
                        className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                          p === pagination.page
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300'
                        }`}>
                        {p}
                      </button>
                    );
                  if (Math.abs(p - pagination.page) === 2) return <span key={p} className="text-gray-400">…</span>;
                  return null;
                })}
                <button onClick={() => changePage(pagination.page + 1)} disabled={pagination.page >= pagination.pages}
                  className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                  <FiChevronRight />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
