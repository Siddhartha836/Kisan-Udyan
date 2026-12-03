import React, { useState, useEffect } from 'react';
import { getTrainingCourses, createCourse, getEnrollmentsV2, enrollFarmerInCourse, markTraineeAttendance, certifyTrainee, getFarmers } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { Award, BookOpen, CheckCircle2, UserCheck, Calendar, ShieldCheck, Plus, Check, X, AlertCircle } from 'lucide-react';

export default function TrainingSystemView() {
  const { user } = useAuth();
  const isFarmer = user?.role === 'FARMER';

  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Course Form Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [code, setCode] = useState('TRN-205');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Smart Irrigation');
  const [durationWeeks, setDurationWeeks] = useState('4');
  const [cost, setCost] = useState('2500');
  const [providerName, setProviderName] = useState('State Agri University');

  // Certification Modal State
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState(null);
  const [certScore, setCertScore] = useState('85');

  useEffect(() => {
    fetchData();
  }, [isFarmer, user]);

  const fetchData = () => {
    setLoading(true);
    const promises = [getTrainingCourses(), getEnrollmentsV2()];
    if (!isFarmer) {
      promises.push(getFarmers());
    }

    Promise.all(promises)
      .then(([cRes, eRes, fRes]) => {
        setCourses(cRes.data || []);
        setEnrollments(eRes.data || []);
        if (fRes) {
          setFarmers(fRes.data.results || fRes.data || []);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleEnroll = async (farmerId, programId) => {
    try {
      await enrollFarmerInCourse({ farmer_id: farmerId, program_id: programId });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAttendance = async (enrollmentId, status) => {
    try {
      await markTraineeAttendance({ enrollment_id: enrollmentId, attendance_status: status });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCertify = async (enrollmentId) => {
    try {
      await certifyTrainee({ enrollment_id: enrollmentId, assessment_score: parseInt(certScore) });
      setSelectedEnrollmentId(null);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await createCourse({
        code,
        title,
        category,
        duration_weeks: parseInt(durationWeeks),
        cost: parseFloat(cost),
        provider_name: providerName,
      });
      setShowCreateModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  // Filter enrollments: for farmer, show ONLY their own enrollments
  const displayedEnrollments = isFarmer
    ? enrollments.filter(
      (enr) =>
        enr.farmer_id === user?.farmer_profile?.farmer_id ||
        enr.farmer_name === user?.farmer_profile?.name ||
        enr.farmer === user?.farmer_profile?.id
    )
    : enrollments;

  const currentFarmerId = user?.farmer_profile?.id || 1;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">
              {isFarmer ? 'My Training Programs & Certified Skills' : 'Training Management & Certification System'}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isFarmer
              ? 'Browse government-subsidized agricultural courses, enroll instantly, and track your attendance & certificates.'
              : 'Course creation, farmer enrollment, daily attendance tracking, assessment scoring, and digital certification.'}
          </p>
        </div>

        {!isFarmer && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg text-xs flex items-center gap-2 shadow-xs"
          >
            <Plus className="w-4 h-4" /> Create Training Course (Provider)
          </button>
        )}
      </div>

      {/* Course Catalog Grid (Function 31, 33) */}
      <div className="space-y-3">
        <h3 className="font-bold text-slate-800 text-sm">
          {isFarmer ? 'Available Skill Upgradation Programs' : `Available Training Programs (${courses.length})`}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map((course) => {
            const isAlreadyEnrolled = isFarmer && displayedEnrollments.some(
              (e) => e.program === course.id || e.program_title === course.title
            );

            return (
              <div key={course.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded">
                    {course.code}
                  </span>
                  <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded">
                    {course.category}
                  </span>
                </div>

                <h4 className="font-bold text-base text-slate-900">{course.title}</h4>
                <p className="text-xs text-slate-500">
                  Provided by: <strong>{course.provider_name}</strong> • Duration: {course.duration_weeks} Weeks • Cost: ₹{course.cost}
                </p>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-600">
                    {course.historical_roi_multiplier}x Historical ROI
                  </span>
                  {isAlreadyEnrolled ? (
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled
                    </span>
                  ) : (
                    <button
                      onClick={() => handleEnroll(isFarmer ? currentFarmerId : (farmers[0]?.farmer_id || farmers[0]?.id || 1), course.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded text-xs shadow-xs"
                    >
                      {isFarmer ? 'Enroll In Course' : 'Enroll Farmer'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Trainee Attendance & Certification Roster (Functions 34, 35) */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <h3 className="font-bold text-slate-800 text-sm">
          {isFarmer ? 'My Enrolled Courses & Attendance Status' : 'Enrolled Trainee Roster & Attendance Telemetry'}
        </h3>

        {displayedEnrollments.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
            {isFarmer ? 'You have not enrolled in any training programs yet. Browse the programs above to enroll.' : 'No trainees enrolled yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  {!isFarmer && <th className="p-2.5">Farmer</th>}
                  <th className="p-2.5">Program</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">{isFarmer ? 'My Attendance %' : 'Attendance %'}</th>
                  {!isFarmer && <th className="p-2.5">Attendance Action</th>}
                  <th className="p-2.5">Assessment & Certificate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {displayedEnrollments.map((enr) => (
                  <tr key={enr.id} className="hover:bg-slate-50">
                    {!isFarmer && <td className="p-2.5 font-bold text-slate-900">{enr.farmer_name} ({enr.farmer_id})</td>}
                    <td className="p-2.5 font-medium">{enr.program_title}</td>
                    <td className="p-2.5 font-bold">
                      <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px]">
                        {enr.status}
                      </span>
                    </td>
                    <td className="p-2.5 font-bold text-slate-800">{enr.attendance_pct}%</td>

                    {/* Attendance Controls (Function 34) - Only for Admins/Providers */}
                    {!isFarmer && (
                      <td className="p-2.5">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleMarkAttendance(enr.id, 'Present')}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded"
                          >
                            Present
                          </button>
                          <button
                            onClick={() => handleMarkAttendance(enr.id, 'Absent')}
                            className="bg-red-50 hover:bg-red-100 text-red-700 text-[10px] font-bold px-2 py-1 rounded"
                          >
                            Absent
                          </button>
                          <button
                            onClick={() => handleMarkAttendance(enr.id, 'Partial')}
                            className="bg-amber-50 hover:bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-1 rounded"
                          >
                            Partial
                          </button>
                        </div>
                      </td>
                    )}

                    {/* Certification Controls (Function 35) */}
                    <td className="p-2.5">
                      {enr.certificate_id ? (
                        <span className="bg-emerald-600 text-white font-bold px-2.5 py-1 rounded text-[10px] flex items-center gap-1 w-max shadow-2xs">
                          <ShieldCheck className="w-3.5 h-3.5" /> {enr.certificate_id}
                        </span>
                      ) : isFarmer ? (
                        <span className="text-slate-400 font-medium italic">Course in progress</span>
                      ) : (
                        <button
                          onClick={() => setSelectedEnrollmentId(enr.id)}
                          className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-1 px-2.5 rounded text-[10px]"
                        >
                          Score & Certify
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Certify Modal - Only for Admins */}
      {!isFarmer && selectedEnrollmentId && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-5 max-w-sm w-full space-y-3 text-xs">
            <h3 className="font-bold text-sm text-slate-900">Score & Certify Trainee</h3>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Final Assessment Score (0-100):</label>
              <input
                type="number"
                value={certScore}
                onChange={(e) => setCertScore(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-emerald-700"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setSelectedEnrollmentId(null)} className="bg-slate-100 px-3 py-1.5 rounded">Cancel</button>
              <button onClick={() => handleCertify(selectedEnrollmentId)} className="bg-emerald-600 text-white font-bold px-4 py-1.5 rounded">
                Generate Certificate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Course Modal */}
      {!isFarmer && showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 text-xs">
            <h3 className="font-bold text-base text-slate-900">Create New Training Course (Provider)</h3>
            <form onSubmit={handleCreateCourse} className="space-y-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Course Code:</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Course Title:</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  placeholder="e.g. Export-Quality Grape Canopy Management"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Category:</label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Duration (Weeks):</label>
                  <input
                    type="number"
                    required
                    value={durationWeeks}
                    onChange={(e) => setDurationWeeks(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Cost (₹):</label>
                  <input
                    type="number"
                    required
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Provider Name:</label>
                  <input
                    type="text"
                    required
                    value={providerName}
                    onChange={(e) => setProviderName(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="bg-slate-100 px-3 py-1.5 rounded font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-1.5 rounded shadow-xs"
                >
                  Publish Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
