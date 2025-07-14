import { FastForward, FastRewind, Pause, PlayArrow } from '@mui/icons-material';
import { Box, IconButton, Slider, TextField, Typography, useMediaQuery, useTheme } from '@mui/material';
import { useCallback, useEffect, useRef, useState } from 'react';

const formatImageDateTime = (date: string, time: string): string => {
    if (!date || !time) {
        return '';
    }

    const timeParts = time.split('_');
    if (timeParts.length < 2) return `${date} Invalid Time Format`;

    const rawTime = timeParts[1];

    if (rawTime.length < 6) return `${date} Invalid Time Format`;

    const hours = parseInt(rawTime.substring(0, 2), 10);
    const minutes = rawTime.substring(2, 4);

    let formattedTime;
    if (hours === 0) {
        formattedTime = `12:${minutes} AM`;
    } else if (hours === 12) {
        formattedTime = `12:${minutes} PM`;
    } else if (hours > 12) {
        formattedTime = `${hours - 12}:${minutes} PM`;
    } else {
        formattedTime = `${hours}:${minutes} AM`;
    }

    return `${date} ${formattedTime}`;
};


export default function App() {
    const [images, setImages] = useState<{
        name: string;
        time: string;
        date: string;
    }[]>([]);
    const [currentImage, setCurrentImage] = useState<string>('');
    const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);
    const [currentImageDateTime, setCurrentImageDateTime] = useState<string>('');
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [intervalSpeed, setIntervalSpeed] = useState<number>(200);

    const theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));

    const playingIntervalRef = useRef<NodeJS.Timer | null>(null);

    useEffect(() => {
        fetch('/images')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                if (data.images && Array.isArray(data.images) && data.images.length > 0) {
                    setImages(data.images);
                    let initialIndex = data.images.length - 1;
                    if (data.images.length > 30) {
                        initialIndex = data.images.length - 30;
                    }
                    const initialImage = data.images[initialIndex];
                    setCurrentImageIndex(initialIndex);
                    setCurrentImage(`/images/${initialImage.date}/${initialImage.time}`);
                    setCurrentImageDateTime(formatImageDateTime(initialImage.date, initialImage.time));
                } else {
                    console.warn('No images found or invalid images data:', data);
                    setImages([]);
                    setCurrentImageIndex(0);
                    setCurrentImage('');
                    setCurrentImageDateTime('');
                }
            })
            .catch(error => {
                console.error('Error fetching images:', error);
            });
    }, []);

    const handleNext = useCallback(() => {
        setCurrentImageIndex(prevIndex => {
            let newIndex = prevIndex + 1;
            if (newIndex >= images.length) {
                newIndex = images.length - 1;
            }
            return newIndex;
        });
    }, [images.length]);

    const handlePrevious = useCallback(() => {
        setCurrentImageIndex(prevIndex => {
            let newIndex = prevIndex - 1;
            if (newIndex < 0) {
                newIndex = 0;
            }
            return newIndex;
        });
    }, [images.length]);

    useEffect(() => {
        if (isPlaying) {
            clearInterval(playingIntervalRef.current!);
            playingIntervalRef.current = setInterval(() => {
                handleNext();
            }, intervalSpeed);
        }
    }, [intervalSpeed, handleNext]);

    useEffect(() => {
        if (images.length > 0) {
            const image = images[currentImageIndex];
            setCurrentImage(`/images/${image.date}/${image.time}`);
            setCurrentImageDateTime(formatImageDateTime(image.date, image.time));
        } else {
            setCurrentImage('');
            setCurrentImageDateTime('');
        }
    }, [currentImageIndex, images]);

    useEffect(() => {
        if (isPlaying && images.length > 0) {
            if (playingIntervalRef.current) {
                clearInterval(playingIntervalRef.current);
            }

            playingIntervalRef.current = setInterval(() => {
                handleNext();
            }, intervalSpeed);
        } else {
            if (playingIntervalRef.current) {
                clearInterval(playingIntervalRef.current);
                playingIntervalRef.current = null;
            }
        }

        return () => {
            if (playingIntervalRef.current) {
                clearInterval(playingIntervalRef.current);
                playingIntervalRef.current = null;
            }
        };
    }, [isPlaying, images.length, handleNext]);

    const handleSliderChange = (event: Event, value: number | number[]) => {
        const newValue = Array.isArray(value) ? value[0] : value;
        setIsPlaying(false);
        if (images.length > 0 && newValue >= 0 && newValue < images.length) {
            setCurrentImageIndex(newValue);
        }
    };

    const handlePlayPause = () => {
        setIsPlaying(prevIsPlaying => !prevIsPlaying);
    };

    return (
        <Box
            sx={{
                position: 'fixed',
                width: '100vw',
                height: '100vh',
                overflow: 'hidden',
                top: 0,
                left: 0,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: 'black',
            }}
        >
            {images.slice(-30).map((image, index) => (
                <div key={index}>
                    <img
                        src={`/images/${image.date}/${image.time}`}
                        style={{ position: 'fixed', left: '-9999px', top: '-9999px' }}
                        alt=""
                    />
                </div>
            ))}

            {currentImage ? (
                <img
                    src={currentImage}
                    alt="Time-lapse image"
                    style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                    }}
                />
            ) : (
                <Typography variant="h5" sx={{ color: 'white' }}>
                    Loading images...
                </Typography>
            )}

            {/* Controls Container - Positioned Absolutely at the top */}
            <Box
                sx={{
                    position: 'absolute', // Overlap the image
                    top: 0,
                    left: 0,
                    right: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.6)', // Semi-transparent dark background for readability
                    padding: isSmallScreen ? '10px' : '20px',
                    display: 'flex',
                    flexDirection: 'column', // Stack controls and date vertically
                    alignItems: 'center',
                    gap: '10px', // Space between control row and date
                    zIndex: 1, // Ensure controls are on top of the image
                }}
            >
                {/* Slider and Buttons Row */}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: isSmallScreen ? 'column' : 'row',
                        alignItems: 'center',
                        width: '100%',
                        maxWidth: '800px', // Keep max width for controls
                        gap: isSmallScreen ? '10px' : '20px',
                    }}
                >
                    <IconButton
                        aria-label="Previous Image"
                        onClick={handlePrevious}
                        disabled={images.length === 0}
                        sx={{ padding: isSmallScreen ? '8px' : '12px', color: 'white' }}
                    >
                        <FastRewind />
                    </IconButton>

                    <Slider
                        aria-label="Image Scrubber"
                        value={currentImageIndex}
                        step={1}
                        marks
                        min={0}
                        max={images.length > 0 ? images.length - 1 : 0}
                        valueLabelFormat={(value) => {
                            if (images.length === 0) return '';
                            const image = images[value];
                            return formatImageDateTime(image.date, image.time);
                        }}
                        onChange={handleSliderChange}
                        valueLabelDisplay="auto"
                        sx={{
                            flexGrow: 1,
                            margin: isSmallScreen ? '0 10px' : '0 20px',
                            color: 'white', // Make slider elements visible on dark background
                        }}
                    />

                    <IconButton
                        aria-label="Next Image"
                        onClick={handleNext}
                        disabled={images.length === 0}
                        sx={{ padding: isSmallScreen ? '8px' : '12px', color: 'white' }}
                    >
                        <FastForward />
                    </IconButton>
                </Box>

                {/* Date/Time Typography and Play/Pause Button */}
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: '10px',
                    width: '100%',
                    justifyContent: 'center',
                    fontSize: isSmallScreen ? '0.8rem' : '2rem', // Adjust font size for small screens
                    fontWeight: 'bold',
                }}>
                    <TextField
                        variant="outlined"
                        size="small"
                        value={intervalSpeed}
                        onChange={(e) => {
                            const newSpeed = parseInt(e.target.value, 10);
                            if (!isNaN(newSpeed) && newSpeed > 0) {
                                setIntervalSpeed(newSpeed);
                            }
                        }}
                        placeholder="Interval (ms)"
                        sx={{
                            width: isSmallScreen ? '100px' : '150px',
                            '& .MuiOutlinedInput-root': {
                                color: 'white', // Text color
                                '& fieldset': {
                                    borderColor: 'white', // Border color
                                },
                                '&:hover fieldset': {
                                    borderColor: 'white', // Hover border color
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: 'white', // Focused border color
                                },
                            },
                            '& .MuiInputLabel-root': {
                                color: 'white', // Label color
                            },
                            '& .MuiInputBase-input': {
                                color: 'white', // Input text color
                            },
                        }}
                    />
                    <Typography
                        variant={isSmallScreen ? "body2" : "h6"}
                        sx={{
                            color: 'white', // Ensure text is visible on the dark overlay
                        }}
                    >
                        {currentImageDateTime}
                    </Typography>
                    <IconButton
                        aria-label="Play/Pause"
                        onClick={handlePlayPause}
                        disabled={images.length === 0}
                        sx={{ padding: isSmallScreen ? '8px' : '12px', color: 'white' }}
                    >
                        {isPlaying ? <Pause /> : <PlayArrow /> }
                    </IconButton>
                </Box>
            </Box>
        </Box>
    );
}
