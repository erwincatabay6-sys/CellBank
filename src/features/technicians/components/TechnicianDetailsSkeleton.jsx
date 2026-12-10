import Skeleton from "../../../components/Skeleton.jsx";

export default function TechnicianDetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading technician details">
      <div className="page-content technician-detail-summary" aria-hidden="true">
        <div className="technician-detail-header">
          <div>
            <Skeleton width={180} height={24} />
            <Skeleton width={110} height={16} />
          </div>
          <div className="technician-detail-counts">
            <Skeleton width={82} height={22} />
            <Skeleton width={82} height={22} />
          </div>
        </div>
        <div className="technician-detail-workload">
          <Skeleton width={134} height={20} />
          <div className="technician-detail-status-counts">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index}><Skeleton width="85%" height={30} /></div>
            ))}
          </div>
        </div>
      </div>
      <div className="pill-tab-list technician-detail-tabs" aria-hidden="true">
        <div className="pill-tab"><Skeleton width={100} height={18} /></div>
        <div className="pill-tab"><Skeleton width={100} height={18} /></div>
      </div>
      <section className="page-content technician-detail-repairs" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} width="100%" height={30} />
        ))}
      </section>
    </div>
  );
}
