import { store } from '../utils/dataStore.js';
import { ok } from '../utils/response.js';

export async function getDashboardOverview(req, res, next) {
  try {
    const isPrivileged = req.user.role === 'admin' || req.user.role === 'staff';

    const allLostFound = await store.lostFound.findAll();
    const visibleComplaints = await store.complaints.findAll(
      isPrivileged ? {} : { submittedBy: req.user._id }
    );
    const visibleVolunteers = await store.volunteers.findAll(
      isPrivileged ? {} : { user: req.user._id }
    );
    const events = await store.events.findAll();

    const lostCount = allLostFound.filter((i) => i.type === 'lost').length;
    const foundCount = allLostFound.filter((i) => i.type === 'found').length;
    const resolvedItemsCount = allLostFound.filter((i) => i.status !== 'Pending').length;

    const openComplaints = visibleComplaints.filter((c) => c.status !== 'Resolved').length;
    const resolvedComplaints = visibleComplaints.filter((c) => c.status === 'Resolved').length;

    // Category breakdown for complaints
    const categories = ['Internet', 'Electricity', 'Water', 'Maintenance', 'Cleanliness', 'Security'];
    const categoryBreakdown = categories.map((cat) => {
      const catItems = visibleComplaints.filter((c) => c.category === cat);
      return {
        category: cat,
        total: catItems.length,
        resolved: catItems.filter((c) => c.status === 'Resolved').length,
      };
    });

    // Weekly activity comparison (last 7 days)
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const weeklySeries = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(today);
      d.setDate(today.getDate() - offset);
      const dayStr = d.toISOString().slice(0, 10);

      const lfForDay = allLostFound.filter(
        (i) => new Date(i.createdAt).toISOString().slice(0, 10) === dayStr
      ).length;
      const compForDay = visibleComplaints.filter(
        (c) => new Date(c.createdAt).toISOString().slice(0, 10) === dayStr
      ).length;

      weeklySeries.push({
        label: `${d.getDate()} ${dayLabels[d.getDay()]}`,
        current: lfForDay + compForDay,
        baseline: Math.max(1, Math.round((lfForDay + compForDay) * 0.65) + ((offset + 1) % 3)),
      });
    }

    // Unified recent table rows
    const unifiedRecords = [
      ...allLostFound.slice(0, 5).map((item) => ({
        _id: item._id,
        module: 'Lost & Found',
        title: item.title,
        category: `${item.type === 'lost' ? 'Lost' : 'Found'} · ${item.category}`,
        owner: item.postedBy?.name || 'Campus Member',
        status: item.status,
        createdAt: item.createdAt,
      })),
      ...visibleComplaints.slice(0, 5).map((c) => ({
        _id: c._id,
        module: 'Complaint',
        title: c.title,
        category: c.category,
        owner: c.submittedBy?.name || 'Campus Member',
        status: c.status,
        createdAt: c.createdAt,
      })),
      ...visibleVolunteers.slice(0, 4).map((v) => ({
        _id: v._id,
        module: 'Volunteer',
        title: v.eventName,
        category: v.availability,
        owner: v.fullName,
        status: v.status,
        createdAt: v.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);

    return ok(res, {
      metrics: {
        lostItems: lostCount,
        foundItems: foundCount,
        resolvedItems: resolvedItemsCount,
        totalLostFound: allLostFound.length,
        openComplaints,
        resolvedComplaints,
        totalComplaints: visibleComplaints.length,
        volunteerCount: visibleVolunteers.length,
        approvedVolunteers: visibleVolunteers.filter((v) => v.status === 'Approved').length,
        upcomingEventsCount: events.length,
      },
      categoryBreakdown,
      weeklySeries,
      recentRecords: unifiedRecords,
      upcomingEvents: events.slice(0, 3),
    });
  } catch (err) {
    next(err);
  }
}
