import ProjectListSkeletonPageComponentStyles from './ProjectListSkeletonPageComponent.module.css';

interface ProjectsSkeletonProps {
    count?: number;
}

export default function ProjectListSkeletonPageComponent({ count = 4 }: ProjectsSkeletonProps) {
    return (
        <>
            {Array.from({ length: count }).map((_, index) => (
                <div key={index} className={ProjectListSkeletonPageComponentStyles.skeletonCard} aria-hidden="true">
                    {/* تصویر کارت */}
                    <div className={`${ProjectListSkeletonPageComponentStyles} ${ProjectListSkeletonPageComponentStyles.bone}`} />

                    {/* اطلاعات داخلی */}
                    <div className={ProjectListSkeletonPageComponentStyles.skeletonInfo}>
                        {/* عنوان پروژه */}
                        <div className={`${ProjectListSkeletonPageComponentStyles.skeletonTitle} ${ProjectListSkeletonPageComponentStyles.bone}`} />

                        {/* تیتر سازندگان */}
                        <div className={`${ProjectListSkeletonPageComponentStyles.skeletonLabel} ${ProjectListSkeletonPageComponentStyles.bone}`} />
                        <div className={ProjectListSkeletonPageComponentStyles.skeletonChipsRow}>
                            <div className={`${ProjectListSkeletonPageComponentStyles.skeletonChip} ${ProjectListSkeletonPageComponentStyles.bone}`} />
                            <div className={`${ProjectListSkeletonPageComponentStyles.skeletonChipWide} ${ProjectListSkeletonPageComponentStyles.bone}`} />
                        </div>

                        {/* تیتر ابزارها */}
                        <div className={`${ProjectListSkeletonPageComponentStyles.skeletonLabel} ${ProjectListSkeletonPageComponentStyles.bone}`} />
                        <div className={ProjectListSkeletonPageComponentStyles.skeletonChipsRow}>
                            <div className={`${ProjectListSkeletonPageComponentStyles.skeletonChipWide} ${ProjectListSkeletonPageComponentStyles.bone}`} />
                            <div className={`${ProjectListSkeletonPageComponentStyles.skeletonChip} ${ProjectListSkeletonPageComponentStyles.bone}`} />
                            <div className={`${ProjectListSkeletonPageComponentStyles.skeletonChip} ${ProjectListSkeletonPageComponentStyles.bone}`} />
                        </div>
                    </div>
                </div>
            ))}
        </>
    );
}
