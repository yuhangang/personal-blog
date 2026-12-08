"use client";

import React, {
    useEffect,
    useState,
    useRef,
    useSyncExternalStore,
    type CSSProperties,
} from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { RevealImage } from '@/components/common/RevealImage/RevealImage';
import styles from './CollectionCard.module.scss';
import FilmNoiseOverlay from '@/components/create/ServiceIntro/FilmNoiseOverlay';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const HOVER_INTENT_MS = 140;

function subscribeReducedMotion(onChange: () => void) {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
}

function getReducedMotion() {
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

interface CollectionCardProps {
    title: string;
    category: string;
    description: string;
    image: string;
    imagePosition?: string;
    video?: string;
    videoPillarbox?: number;
    href: string;
    location: string;
    year: string;
    cta: string;
    index: number;
    size?: 'large' | 'medium' | 'small';
    variant?: 'grid' | 'band';
}

export default function CollectionCard({
    title,
    category,
    description,
    image,
    imagePosition,
    video,
    videoPillarbox,
    href,
    location,
    year,
    cta,
    index,
    size = 'medium',
    variant = 'grid',
}: CollectionCardProps) {
    const [isHovered, setIsHovered] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const hoverTimerRef = useRef<number | null>(null);
    const prefersReducedMotion = useSyncExternalStore(
        subscribeReducedMotion,
        getReducedMotion,
        () => false,
    );
    const mediaStyle = imagePosition
        ? ({ '--media-position': imagePosition } as CSSProperties)
        : undefined;
    // Lets the stylesheet crop black side bars baked into the video file.
    const videoStyle = videoPillarbox
        ? ({ '--video-pillarbox': videoPillarbox } as CSSProperties)
        : undefined;

    useEffect(() => {
        return () => {
            if (hoverTimerRef.current !== null) {
                window.clearTimeout(hoverTimerRef.current);
            }
        };
    }, []);

    const handleMouseEnter = () => {
        if (!videoRef.current || prefersReducedMotion) return;
        if (hoverTimerRef.current !== null) {
            window.clearTimeout(hoverTimerRef.current);
        }
        hoverTimerRef.current = window.setTimeout(() => {
            hoverTimerRef.current = null;
            setIsHovered(true);
            videoRef.current?.play().catch(() => {});
        }, HOVER_INTENT_MS);
    };

    const handleMouseLeave = () => {
        if (hoverTimerRef.current !== null) {
            window.clearTimeout(hoverTimerRef.current);
            hoverTimerRef.current = null;
        }
        setIsHovered(false);
        if (videoRef.current) {
            videoRef.current.pause();
            videoRef.current.currentTime = 0;
        }
    };

    if (variant === 'band') {
        const seriesCode = String(index + 1).padStart(2, '0');

        return (
            <div className={styles.bandWrapper}>
                {/* An editorial plate: the photo stays clean apart from a cover-style
                    credit, and the words sit in a caption beneath it, as on the
                    site's page covers and the About bio. */}
                <Link
                    href={href}
                    className={styles.bandLink}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                >
                    <article className={styles.bandCard}>
                        <div className={styles.bandFrame}>
                            <div
                                className={styles.bandMedia}
                                style={mediaStyle}
                                aria-hidden="true"
                            >
                                <RevealImage
                                    src={image}
                                    alt=""
                                    fill
                                    className={styles.image}
                                    sizes="(min-width: 1600px) 1320px, (min-width: 1200px) 1120px, calc(100vw - 40px)"
                                />

                                {video && (
                                    <video
                                        ref={videoRef}
                                        src={video}
                                        style={videoStyle}
                                        className={`${styles.video} ${isHovered && !prefersReducedMotion ? styles.visible : ''}`}
                                        muted
                                        loop
                                        playsInline
                                        preload="none"
                                    />
                                )}

                                <div className={styles.bandScrim} />
                            </div>

                            <p className={styles.bandCredit}>
                                {location} · {year}
                            </p>
                        </div>

                        <div className={styles.bandCaption}>
                            <div className={styles.bandHeading}>
                                <p className={styles.bandKicker}>
                                    <span className={styles.bandIndex}>{seriesCode}</span>
                                    {category}
                                </p>
                                <h3 className={styles.bandTitle}>{title}</h3>
                            </div>

                            <div className={styles.bandBody}>
                                <p className={styles.bandDescription}>{description}</p>
                                <span className={styles.bandCta}>
                                    <span>{cta}</span>
                                    {/* Internal link: a plain arrow, as on CinematicCover; the
                                        footer keeps the up-right arrow for external links. */}
                                    <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
                                </span>
                            </div>
                        </div>
                    </article>
                </Link>
            </div>
        );
    }

    return (
        <div className={`${styles.cardWrapper} ${styles[size]}`}>
            <Link 
                href={href} 
                className={styles.card}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
            >
                <div className={styles.imageContainer}>
                    <RevealImage
                        src={image}
                        alt={title}
                        fill
                        className={styles.image}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    
                    {video && (
                        <video
                            ref={videoRef}
                            src={video}
                            style={videoStyle}
                            className={`${styles.video} ${isHovered && !prefersReducedMotion ? styles.visible : ''}`}
                            muted
                            loop
                            playsInline
                            preload="none"
                        />
                    )}

                    <FilmNoiseOverlay className={styles.noise} />
                    
                    <div className={styles.overlay}>
                        <div className={styles.topInfo}>
                            <span className={styles.category}>{category}</span>
                            <span className={styles.year}>{year}</span>
                        </div>
                        
                        <div className={styles.bottomInfo}>
                            <h3 className={styles.title}>{title}</h3>
                            <div className={styles.footer}>
                                <span className={styles.location}>{location}</span>
                                <span className={styles.cta}>{cta}</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className={styles.descriptionWrapper}>
                    <p className={styles.description}>{description}</p>
                </div>
            </Link>
        </div>
    );
}
