import SearchOptionsSkeletonComponentStyles from './SearchOptionsSkeletonComponent.module.css';

interface MembersSkeletonProps {
    count?: number;
}

export default function SearchOptionsSkeletonComponent({ count = 3 }: MembersSkeletonProps) {
    return (
        <div className={SearchOptionsSkeletonComponentStyles.skeletonContainer} aria-hidden="true">
            {Array.from({ length: count }).map((_, index) => {
                // ایجاد طول‌های مختلف برای طبیعی‌تر شدن ظاهر لیست (مثل نام‌های کوتاه و بلند)
                const textWidths = ['70%', '85%', '60%'];
                const currentWidth = textWidths[index % textWidths.length];

                return (
                    <div key={index} className={SearchOptionsSkeletonComponentStyles.skeletonItem}>
                        {/* شبیه‌ساز چک‌باکس */}
                        <div className={`${SearchOptionsSkeletonComponentStyles.skeletonCheckbox} ${SearchOptionsSkeletonComponentStyles.bone}`} />
                        {/* شبیه‌ساز متن لیبل */}
                        <div
                            className={`${SearchOptionsSkeletonComponentStyles.skeletonText} ${SearchOptionsSkeletonComponentStyles.bone}`}
                            style={{ width: currentWidth }}
                        />
                    </div>
                );
            })}
        </div>
    );
}
