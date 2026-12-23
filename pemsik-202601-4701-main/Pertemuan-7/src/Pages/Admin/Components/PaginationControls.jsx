const PaginationControls = ({ page, totalPages, totalCount, onPrev, onNext }) => {
  return (
    <div className="flex justify-between items-center mt-4">
      <p className="text-sm text-gray-600">
        Halaman {totalPages === 0 ? 0 : page} dari {totalPages} (Total: {totalCount} data)
      </p>
      <div className="flex gap-2">
        <button
          className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded disabled:opacity-50"
          onClick={onPrev}
          disabled={page === 1 || totalPages === 0}
        >
          Prev
        </button>
        <button
          className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded disabled:opacity-50"
          onClick={onNext}
          disabled={page >= totalPages || totalPages === 0}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default PaginationControls;