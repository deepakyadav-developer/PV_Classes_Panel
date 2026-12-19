// src/components/Pages/Results/ResultManagement.jsx
import React, { useEffect, useState } from "react";
import axiosInstance from "../../../config/AxiosInstance";
import { toast } from "react-toastify";
import {
    FiEye,
    FiX,
    FiTrash2,
    FiEdit2,
    FiPlus,
    FiBarChart2,
    FiAward,
} from "react-icons/fi";

import GlobalTable from "../../common/GlobalTable";
import TableFilters from "../../common/TableFilters";
import TableActionButton from "../../common/TableActionButton";

const SUBJECT_POSTS = [
    "PRT SPECIAL EDUCATOR",
    "TGT SPECIAL EDUCATOR",
];

const COURSES_JOINED = [
    "OFFLINE INTERVIEW PROGRAM",
    "Online interview program",
    "ONLINE COURSE",
    "ONLINE TEST SERIES",
    "YOUTUBE",
    "offline course",
];

const INITIAL_FORM_DATA = {
    name: "",
    mobile: "",
    rollNo: "",
    rank: "",
    subjectPost: "",
    courseJoined: "",
    remark: "",
};

function ResultManagement() {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedResult, setSelectedResult] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState("add"); // "add" | "edit" | "view"
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportData, setReportData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterSubjectPost, setFilterSubjectPost] = useState("");
    const [filterCourseJoined, setFilterCourseJoined] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState(INITIAL_FORM_DATA);

    const limit = 10;

    // Fetch all results with pagination and filters
    const fetchResults = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: currentPage,
                limit,
            });
            if (searchTerm) params.append("search", searchTerm);
            if (filterSubjectPost) params.append("subjectPost", filterSubjectPost);
            if (filterCourseJoined) params.append("courseJoined", filterCourseJoined);

            const response = await axiosInstance.get(`/results?${params.toString()}`);
            setResults(response.data.data || []);
            setTotalPages(response.data.totalPages || 1);
        } catch (err) {
            console.error(err);
            toast.error("Failed to fetch results");
        } finally {
            setLoading(false);
        }
    };

    // Fetch single result by ID for view modal
    const fetchResultById = async (id) => {
        try {
            const response = await axiosInstance.get(`/results/${id}`);
            setSelectedResult(response.data.data);
            setModalMode("view");
            setShowModal(true);
        } catch {
            toast.error("Failed to fetch result details");
        }
    };

    // Delete result
    const deleteResult = async (id) => {
        if (window.confirm("Are you sure you want to delete this result?")) {
            try {
                await axiosInstance.delete(`/results/${id}`);
                toast.success("Result deleted successfully");
                fetchResults();
            } catch {
                toast.error("Failed to delete result");
            }
        }
    };

    // Update result
    const updateResult = async (id, data) => {
        setIsSubmitting(true);
        try {
            await axiosInstance.put(`/results/${id}`, data);
            toast.success("Result updated successfully");
            closeModal();
            fetchResults();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to update result");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Create new result
    const createResult = async (data) => {
        setIsSubmitting(true);
        try {
            await axiosInstance.post("/results", data);
            toast.success("Result created successfully");
            closeModal();
            fetchResults();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to create result");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Fetch report summary
    const fetchReportSummary = async () => {
        setLoading(true);
        try {
            const response = await axiosInstance.get("/results/report/summary");
            setReportData(response.data.data || []);
            setShowReportModal(true);
        } catch {
            toast.error("Failed to fetch report summary");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (modalMode === "edit" && selectedResult) {
            updateResult(selectedResult._id, formData);
        } else if (modalMode === "add") {
            createResult(formData);
        }
    };

    const handleEdit = (result) => {
        setSelectedResult(result);
        setFormData({
            name: result.name || "",
            mobile: result.mobile || "",
            rollNo: result.rollNo || "",
            rank: result.rank || "",
            subjectPost: result.subjectPost || "",
            courseJoined: result.courseJoined || "",
            remark: result.remark || "",
        });
        setModalMode("edit");
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setFormData(INITIAL_FORM_DATA);
        setSelectedResult(null);
    };

    const handleAddNew = () => {
        setFormData(INITIAL_FORM_DATA);
        setSelectedResult(null);
        setModalMode("add");
        setShowModal(true);
    };

    useEffect(() => {
        fetchResults();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentPage, searchTerm, filterSubjectPost, filterCourseJoined]);

    const getSubjectBadgeColor = (subjectPost) => {
        if (subjectPost === "PRT SPECIAL EDUCATOR") return "bg-blue-100 text-blue-800";
        if (subjectPost === "TGT SPECIAL EDUCATOR") return "bg-purple-100 text-purple-800";
        return "bg-gray-100 text-gray-800";
    };

    const resultFilterOptions = [
        {
            key: "subjectPost",
            value: filterSubjectPost,
            onChange: (value) => {
                setFilterSubjectPost(value);
                setCurrentPage(1);
            },
            options: [
                { value: "", label: "All Subjects / Posts" },
                ...SUBJECT_POSTS.map((post) => ({
                    value: post,
                    label: post,
                })),
            ],
        },
        {
            key: "courseJoined",
            value: filterCourseJoined,
            onChange: (value) => {
                setFilterCourseJoined(value);
                setCurrentPage(1);
            },
            options: [
                { value: "", label: "All Courses Joined" },
                ...COURSES_JOINED.map((course) => ({
                    value: course,
                    label: course,
                })),
            ],
        },
    ];

    const resultColumns = [
        {
            key: "serial",
            header: "S.No",
            render: (_result, index) => (currentPage - 1) * limit + index + 1,
        },
        {
            key: "name",
            header: "Student Name",
            cellClassName: "font-medium text-gray-900 whitespace-nowrap",
            render: (result) => result.name || "N/A",
        },
        {
            key: "mobile",
            header: "Mobile No.",
            cellClassName: "whitespace-nowrap text-gray-700",
            render: (result) => result.mobile || "N/A",
        },
        {
            key: "rollNo",
            header: "Main Exam Roll No.",
            cellClassName: "whitespace-nowrap font-medium text-gray-800",
            render: (result) => result.rollNo || "N/A",
        },
        {
            key: "rank",
            header: "Rank",
            render: (result) => (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 whitespace-nowrap">
                    {result.rank || "N/A"}
                </span>
            ),
        },
        {
            key: "subjectPost",
            header: "Subject / Post",
            render: (result) => (
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${getSubjectBadgeColor(result.subjectPost)}`}>
                    {result.subjectPost || "N/A"}
                </span>
            ),
        },
        {
            key: "courseJoined",
            header: "Course Joined",
            render: (result) => (
                <span className="px-2.5 py-1 bg-gray-100 rounded-full text-xs font-semibold text-gray-700 whitespace-nowrap">
                    {result.courseJoined || "N/A"}
                </span>
            ),
        },
        {
            key: "remark",
            header: "Remark",
            cellClassName: "max-w-xs",
            render: (result) => (
                <p className="text-sm text-gray-600 truncate" title={result.remark || ""}>
                    {result.remark || "No remark"}
                </p>
            ),
        },
        {
            key: "createdAt",
            header: "Date",
            cellClassName: "whitespace-nowrap text-gray-500",
            render: (result) => result.createdAt ? new Date(result.createdAt).toLocaleDateString() : "N/A",
        },
        {
            key: "actions",
            header: "Actions",
            render: (result) => (
                <div className="flex gap-2">
                    <TableActionButton
                        tone="view"
                        onClick={() => fetchResultById(result._id)}
                        title="View Details"
                    >
                        <FiEye size={18} />
                    </TableActionButton>

                    <TableActionButton
                        tone="edit"
                        onClick={() => handleEdit(result)}
                        title="Edit"
                    >
                        <FiEdit2 size={18} />
                    </TableActionButton>

                    <TableActionButton
                        tone="delete"
                        onClick={() => deleteResult(result._id)}
                        title="Delete"
                    >
                        <FiTrash2 size={18} />
                    </TableActionButton>
                </div>
            ),
        },
    ];

    const resultExportColumns = [
        {
            key: "serial",
            header: "S.No",
            value: (_result, index) => (currentPage - 1) * limit + index + 1,
        },
        { key: "name", header: "Student Name", value: (result) => result.name || "N/A" },
        { key: "mobile", header: "Mobile No.", value: (result) => result.mobile || "N/A" },
        { key: "rollNo", header: "Main Exam Roll No.", value: (result) => result.rollNo || "N/A" },
        { key: "rank", header: "Rank", value: (result) => result.rank || "N/A" },
        { key: "subjectPost", header: "Subject / Post", value: (result) => result.subjectPost || "N/A" },
        { key: "courseJoined", header: "Course Joined", value: (result) => result.courseJoined || "N/A" },
        { key: "remark", header: "Remark", value: (result) => result.remark || "No remark" },
        {
            key: "createdAt",
            header: "Date",
            value: (result) => result.createdAt ? new Date(result.createdAt).toLocaleDateString() : "N/A",
        },
    ];

    const totalReportStudents = reportData.reduce((sum, item) => sum + (item.totalStudents || 0), 0);

    return (
        <div className="p-3 sm:p-6 bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto">
                <div className="bg-gradient-to-r from-[#204972] to-[#87b105] rounded-xl shadow-lg mb-6 p-4 sm:p-6 text-white">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            <h2 className="flex items-center text-xl font-bold sm:text-2xl">
                                <FiAward className="mr-2" /> Exam Results Management
                            </h2>
                            <p className="mt-1 opacity-90">Manage and analyze student exam results</p>
                        </div>
                        <div className="grid w-full grid-cols-1 gap-3 sm:w-auto sm:grid-cols-2">
                            <button
                                onClick={fetchReportSummary}
                                className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#204972] px-4 py-2 text-white transition hover:bg-[#183654] sm:w-auto"
                            >
                                <FiBarChart2 /> View Report
                            </button>
                            <button
                                onClick={handleAddNew}
                                className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#204972] px-4 py-2 text-white transition hover:bg-[#183654] sm:w-auto"
                            >
                                <FiPlus /> Add Result
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="mb-6">
                    <TableFilters
                        searchValue={searchTerm}
                        onSearchChange={(value) => {
                            setSearchTerm(value);
                            setCurrentPage(1);
                        }}
                        searchPlaceholder="Search by name, mobile, roll no, or rank..."
                        filters={resultFilterOptions}
                        exportData={results}
                        exportColumns={resultExportColumns}
                        exportFileName={`exam-results-${new Date().toISOString().split("T")[0]}.csv`}
                        rightContent={
                            <button
                                onClick={() => {
                                    setSearchTerm("");
                                    setFilterSubjectPost("");
                                    setFilterCourseJoined("");
                                    setCurrentPage(1);
                                }}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                            >
                                Clear Filters
                            </button>
                        }
                    />
                </div>

                {/* Results Table */}
                <div className="bg-white rounded-xl shadow-md overflow-hidden">
                    <div className="overflow-x-auto">
                        {loading ? (
                            <div className="text-center py-20">
                                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
                                <p className="mt-2 text-gray-500">Loading...</p>
                            </div>
                        ) : (
                            <GlobalTable
                                columns={resultColumns}
                                data={results}
                                loading={loading}
                                loadingText="Loading results..."
                                emptyText="No results found"
                                wrapperClassName="border-0 rounded-none shadow-none"
                                pagination={{
                                    currentPage,
                                    totalPages,
                                    onPageChange: setCurrentPage,
                                }}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* Modal for Add/Edit/View */}
            {showModal && (
                <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center p-6 border-b border-white/20 bg-gradient-to-r from-[#204972] to-[#87b105] text-white">
                            <h3 className="text-xl font-bold">
                                {modalMode === "view"
                                    ? "Result Details"
                                    : modalMode === "edit"
                                    ? "Edit Result"
                                    : "Add New Result"}
                            </h3>
                            <button
                                onClick={closeModal}
                                className="rounded-full p-2 text-white/80 hover:bg-white/15 hover:text-white transition"
                            >
                                <FiX size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6">
                            {modalMode === "view" && selectedResult ? (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-500 mb-1">1. Name</p>
                                            <p className="text-base font-semibold text-gray-900">{selectedResult.name || "N/A"}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-500 mb-1">2. Mobile No.</p>
                                            <p className="text-base font-semibold text-gray-900">{selectedResult.mobile || "N/A"}</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-500 mb-1">3. Main Exam Roll No.</p>
                                            <p className="text-base font-semibold text-gray-900">{selectedResult.rollNo || "N/A"}</p>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-lg">
                                            <p className="text-sm text-gray-500 mb-1">4. Rank</p>
                                            <p className="text-xl font-bold text-emerald-600">{selectedResult.rank || "N/A"}</p>
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <p className="text-sm text-gray-500 mb-1">5. Subject / Post</p>
                                        <p className="text-base font-semibold text-gray-900">{selectedResult.subjectPost || "N/A"}</p>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <p className="text-sm text-gray-500 mb-1">6. Course Joined at PV CLASSES</p>
                                        <p className="text-base font-semibold text-gray-900">{selectedResult.courseJoined || "N/A"}</p>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <p className="text-sm text-gray-500 mb-1">7. Remark</p>
                                        <p className="text-gray-700">{selectedResult.remark || "No remark"}</p>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <p className="text-sm text-gray-500 mb-1">Submitted On</p>
                                        <p className="text-gray-600">
                                            {selectedResult.createdAt ? new Date(selectedResult.createdAt).toLocaleString() : "N/A"}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            1. Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="Enter student name"
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            2. Mobile No. <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="tel"
                                            required
                                            placeholder="Enter mobile number"
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                            value={formData.mobile}
                                            onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                3. Main Exam Roll No. <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                placeholder="Enter roll no."
                                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                                value={formData.rollNo}
                                                onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                4. Rank <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                placeholder="Enter rank"
                                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                                value={formData.rank}
                                                onChange={(e) => setFormData({ ...formData, rank: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            5. Choose Subject / Post <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            required
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                            value={formData.subjectPost}
                                            onChange={(e) => setFormData({ ...formData, subjectPost: e.target.value })}
                                        >
                                            <option value="">Select Subject / Post</option>
                                            {SUBJECT_POSTS.map((post) => (
                                                <option key={post} value={post}>
                                                    {post}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            6. Course Joined at PV CLASSES <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            required
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                            value={formData.courseJoined}
                                            onChange={(e) => setFormData({ ...formData, courseJoined: e.target.value })}
                                        >
                                            <option value="">Select Course Joined</option>
                                            {COURSES_JOINED.map((course) => (
                                                <option key={course} value={course}>
                                                    {course}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            7. Remark <span className="text-gray-400 text-xs">(Optional)</span>
                                        </label>
                                        <textarea
                                            rows="3"
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                            value={formData.remark}
                                            onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                                            placeholder="Enter any remark (optional)..."
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition form-cancel-button"
                                >
                                    {modalMode === "view" ? "Close" : "Cancel"}
                                </button>
                                {modalMode !== "view" && (
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition disabled:opacity-50"
                                    >
                                        {isSubmitting ? "Saving..." : modalMode === "edit" ? "Update" : "Create"}
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Report Summary Modal */}
            {showReportModal && (
                <div className="fixed inset-0 bg-gray-900/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center p-6 bg-gradient-to-r from-[#204972] to-[#87b105] text-white">
                            <h3 className="text-xl font-bold flex items-center">
                                <FiBarChart2 className="mr-2" /> Exam Results Report Summary
                            </h3>
                            <button
                                onClick={() => setShowReportModal(false)}
                                className="rounded-full p-2 text-white/80 hover:bg-white/15 hover:text-white transition"
                            >
                                <FiX size={24} />
                            </button>
                        </div>

                        <div className="p-6">
                            {reportData.length === 0 ? (
                                <p className="text-center text-gray-500 py-8">No result data available for report.</p>
                            ) : (
                                <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {reportData.map((item, index) => {
                                            const share = totalReportStudents > 0
                                                ? ((item.totalStudents / totalReportStudents) * 100).toFixed(1)
                                                : 0;
                                            return (
                                                <div
                                                    key={index}
                                                    className="rounded-xl border border-[#204972]/10 bg-gradient-to-br from-[#204972]/[0.04] to-[#87b105]/[0.08] p-5 shadow-sm"
                                                >
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div>
                                                            <span className="inline-block px-2.5 py-1 bg-[#87b105]/15 text-[#527000] rounded-full text-xs font-semibold mb-2">
                                                                {item._id?.subjectPost || "Unspecified Post"}
                                                            </span>
                                                            <h4 className="text-base font-bold text-gray-800">
                                                                {item._id?.courseJoined || "Unspecified Course"}
                                                            </h4>
                                                        </div>
                                                        <span className="flex h-11 min-w-11 items-center justify-center rounded-xl bg-[#204972] px-3 text-xl font-bold text-white">
                                                            {item.totalStudents}
                                                        </span>
                                                    </div>

                                                    <div className="mt-3">
                                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                                            <div
                                                                className="bg-gradient-to-r from-[#204972] to-[#87b105] h-2 rounded-full"
                                                                style={{ width: `${share}%` }}
                                                            ></div>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-1">Share: {share}% of total results</p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Overall Statistics */}
                                    <div className="mt-6 p-5 bg-[#204972]/[0.05] rounded-xl border border-[#204972]/15">
                                        <h4 className="font-bold text-[#204972] mb-3">Overall Statistics</h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-sm text-slate-500">Total Groups</p>
                                                <p className="text-2xl font-bold text-[#204972]">{reportData.length}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-500">Total Results</p>
                                                <p className="text-2xl font-bold text-[#87b105]">{totalReportStudents}</p>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ResultManagement;
