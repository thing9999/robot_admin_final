/* Deprecated - Not being used anymore */
import { useState, useEffect } from 'react';
// @mui
import {
    Box,
    Card,
    Grid,
    Container,
    Typography,
} from '@mui/material';
// routes
// _mock
// import _mock from '../../_mock';
// components
import axios from '../../util/axios';
import Image from '../../components/image';
import Lightbox from '../../components/lightbox';

// ----------------------------------------------------------------------

// const imagesLightbox = [...Array(8)].map((_, index) => ({
//   src: _mock.image.cover(index + 1),
//   title: 'Flamingo',
//   description: 'Vicko Mozara \n Veliki zali, Dubravica, Croatia',
// }));

// ----------------------------------------------------------------------

const getDateFormat = (created) => {
    const date = new Date(created);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        hour12: false
    });
}

export default function DemoLoggingPage({ poiId }) {
    // eslint-disable-next-line no-unused-vars
    const [state, setState] = useState({
        disabledZoom: false,
        disabledVideo: false,
        disabledTotal: false,
        disabledCaptions: true,
        disabledSlideshow: false,
        disabledThumbnails: false,
        disabledFullscreen: false,
    });

    const [loggingList, setLoggingList] = useState(undefined);

    const createByPoiId = async (poiId) => {
        try {
            console.log("createByPoiId", poiId);
            const response = await axios.get('/api/logs/search', {
                params: { poiId },
            });
            const logs = response.data.logs;
            console.log("logs", logs);

            const loggings = [];
            for (let i = 0; i < logs.length; i++) {

                const restApi = `/download/${logs[i].filepath}`;
                console.log(`${restApi}`, logs[i]);
                const response = await axios.get(restApi, { responseType: 'blob' });

                const blob = new Blob([response.data]);
                const url = URL.createObjectURL(blob);

                loggings.push({
                    id: logs[i].logId,
                    title: logs[i].ownerPoi.poiName,
                    description: getDateFormat(logs[i].created),
                    extra: logs[i].extra,
                    src: url,
                });
            }

            console.log('logging', loggings);

            setLoggingList(loggings);
        } catch (err) {
            console.error(err);
        }
    }

    useEffect(() => {
        poiId && createByPoiId(poiId);
    }, [poiId]);


    // const handleChange = (event) => {
    //   setState({
    //     ...state,
    //     [event.target.name]: event.target.checked,
    //   });
    // };

    const [selectedImage, setSelectedImage] = useState(-1);

    const handleOpenBasic = (imageId) => {
        const imageIndex = loggingList.findIndex((image) => image.id === imageId);
        console.log(`handleOpenBasic ${imageIndex}`);
        setSelectedImage(imageIndex);
    };

    const handleCloseBasic = () => {
        setSelectedImage(-1);
    };

    return (
        <>
            <Container sx={{ my: 10 }}>
                <Card sx={{ p: 3 }}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={12}>
                            <Box
                                gap={1}
                                display="grid"
                                gridTemplateColumns={{
                                    xs: 'repeat(2, 1fr)',
                                    sm: 'repeat(3, 1fr)',
                                    md: 'repeat(4, 1fr)',
                                }}
                            >
                                {/* {imagesLightbox.map((img) => ( */}
                                {loggingList && loggingList.map((img) => (
                                    <Box key={img.id} sx={{ position: 'relative', border: '2px solid #fceeee', p: '0.3em' }}>
                                        <Image
                                            key={img.id}
                                            alt={`${img.title} ${img.extra}`}
                                            src={img.src}
                                            ratio="1/1"
                                            onClick={() => handleOpenBasic(img.id)}
                                            sx={{
                                                borderRadius: 1,
                                                cursor: 'pointer',
                                            }}
                                        />
                                        {img.extra !== 'undefined' && <Box sx={{ position: 'absolute', bottom: '10%', left: '1em', px: '0.5em' }}>
                                            <Typography variant="body1">{`${img.extra}`}</Typography>
                                        </Box>
                                        }
                                    </Box>
                                ))}
                            </Box>
                        </Grid>

                        {/* <Grid item xs={12} md={3}>
              <Paper sx={{ p: 3, bgcolor: 'background.neutral', borderRadius: 2 }}>
                <FormControl component="fieldset" variant="standard">
                  <Stack spacing={2}>
                    <FormLabel component="legend" sx={{ typography: 'body2' }}>
                      Controls
                    </FormLabel>

                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          name="disabledZoom"
                          checked={state.disabledZoom}
                          onChange={handleChange}
                        />
                      }
                      label="Disabled Zoom"
                    />

                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          name="disabledTotal"
                          checked={state.disabledTotal}
                          onChange={handleChange}
                        />
                      }
                      label="Disabled Total"
                    />

                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          name="disabledVideo"
                          checked={state.disabledVideo}
                          onChange={handleChange}
                        />
                      }
                      label="Disabled Video"
                    />

                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          name="disabledCaptions"
                          checked={state.disabledCaptions}
                          onChange={handleChange}
                        />
                      }
                      label="Disabled Captions"
                    />

                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          name="disabledSlideshow"
                          checked={state.disabledSlideshow}
                          onChange={handleChange}
                        />
                      }
                      label="Disabled Slideshow"
                    />

                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          name="disabledThumbnails"
                          checked={state.disabledThumbnails}
                          onChange={handleChange}
                        />
                      }
                      label="Disabled Thumbnails"
                    />

                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          name="disabledFullscreen"
                          checked={state.disabledFullscreen}
                          onChange={handleChange}
                        />
                      }
                      label="Disabled Fullscreen"
                    />
                  </Stack>
                </FormControl>
              </Paper>
            </Grid> */}
                    </Grid>
                </Card>
            </Container>

            {loggingList && <Lightbox
                disabledZoom={state.disabledZoom}
                disabledTotal={state.disabledTotal}
                disabledVideo={state.disabledVideo}
                disabledCaptions={state.disabledCaptions}
                disabledSlideshow={state.disabledSlideshow}
                disabledThumbnails={state.disabledThumbnails}
                disabledFullscreen={state.disabledFullscreen}
                index={selectedImage}
                open={selectedImage >= 0}
                close={handleCloseBasic}
                slides={[
                    ...loggingList,
                    // ...imagesLightbox,
                    // {
                    //   type: 'video',
                    //   width: 1280,
                    //   height: 720,
                    //   poster:
                    //     'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg',
                    //   sources: [
                    //     {
                    //       src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                    //       type: 'video/mp4',
                    //     },
                    //   ],
                    // },
                ]}
            />
            }
        </>
    );
}
