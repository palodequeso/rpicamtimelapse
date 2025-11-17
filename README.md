# Raspberry-Pi/RpiCam/Bash/Express/React Timelapse System

## What?
If you put a Raspberry-Pi and a Raspberry-Pi Camera Module together, you can build a pretty nice and simple timelapse system. I use mine to monitor a sourdough starter. By default it utilizes a simple express server and set of bash scripts. They do not need to be on the same host, but they can be. The front-end is a simple React/TypeScript based image list scrubber.

## Setup
- Get a Raspberry-Pi and install their OS, you don't need to have a GUI. I would install SSH for ease, up to you.
    - I used an RPi Zero 2W and a 5MP module. I then bought a simple camera case for the duo. I think in total it was 32 USD.
- Install a camera module via the ribbon cable.
- Copy the bash scripts in rpi-scripts onto the operating system somewhere, it can be your home dir. (`captureimage.sh, checkforimagesorreboot.sh, deleteoldimages.sh, catchupupload.sh, rotatelogs.sh`)
- Make scripts executable: `chmod +x /some/dir/*.sh`
- Setup each script:
    - **captureimage.sh** (captures images with retry logic):
        - change `LOCAL_DIR` to be where you want the images to be captured to (default: `/var/captures/`)
        - change `REMOTE_DIR` to be where you want the images to be read from for the web UI (default: `/mnt/share/captures`)
        - change `LOG_FILE` if you want logs elsewhere (default: `/var/captures/capture.log`)
    - **catchupupload.sh** (uploads any missed images):
        - change `LOCAL_DIR` and `REMOTE_DIR` to match captureimage.sh
        - change `LOG_FILE` if desired (default: `/var/captures/catchup.log`)
    - **checkforimagesorreboot.sh**:
        - change `BASE_DIR` to be where you want to see images coming in, typically the same as `LOCAL_DIR` in captureimage.sh
    - **deleteoldimages.sh**:
        - change `TARGET_DIR` to be where you want to check for old images to delete, defaults to 7 days
        - Based on the directory/filename structure from captureimage.sh
    - **rotatelogs.sh** (prevents log files from growing too large):
        - change `LOG_DIR` to match your capture directory (default: `/var/captures`)
- Setup cron, by default I use a 2 minute schedule:
    - `crontab -e`
    - `*/2 * * * * /some/dir/captureimage.sh`
    - `*/10 * * * * /some/dir/checkforimagesorreboot.sh >> /some/dir/rebootcheck.log 2>&1`
    - `0 * * * * /some/dir/catchupupload.sh` (runs hourly to catch up any missed uploads)
    - `1 1 * * * /some/dir/deleteoldimages.sh >> /some/dir/crondelete.log 2>&1`
    - `0 2 * * * /some/dir/rotatelogs.sh` (rotates logs daily to prevent disk filling)
    - **NOTE:** The captureimage.sh script now includes its own logging, so no need to redirect its output in cron
- Setup web-ui
    - Checkout the repo where you want to serve from.
    - `npm i` in the directory
    - `npm run backend:build && npm run frontend:build`
    - `IMAGES_DIR=/path/to/remote/dir npm run start`
    - Load in browser at <https://host:8454>
    - I run this as a service so if you do, stop npm...
    - `sudo nano /etc/systemd/system/uihost.service`
    - add contents of uihost.service and change `IMAGES_DIR=/some/pictures/dir` to use the dir you specified as `REMOTE_DIR` above.
    - `sudo systemctl enable uihost.service`
    - `sudo systemctl start uihost.service`
    - `sudo systemctl status uihost.service`
    - you should now be able to navigateo the URL the same as running `npm start` directly


![image](screenshot.png)
