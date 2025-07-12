# Caregiver Daily Logbook

A comprehensive web application designed to help caregivers track and manage daily care activities for patients. The application features a modern, responsive design with the main color scheme of #20B2AA (Light Sea Green).

## Features

### 🏥 Patient Information Management
- **Add/Edit Patients**: Complete patient profiles with name, age, gender, emergency contact, and medical history
- **Photo Upload**: Optional patient photo storage
- **Patient Selection**: Easy dropdown selection with visual highlighting
- **Search & Delete**: Patient search functionality and secure deletion
- **Data Persistence**: All patient data stored locally using localStorage

### 📋 Daily Overview Tab
- **Caregiver Information**: Record caregiver name and general observations
- **Editable Task List**: Add, complete, and delete daily tasks with checkbox functionality
- **Meal Tracking**: Log meals with type, time, description, and notes
- **Bowel Movement Tracking**: Record Bristol scale, time, color, consistency, and notes
- **Sleep Monitoring**: Track sleep start/end times, quality, and duration calculation

### 💊 Medication Management
- **Add/Edit Medications**: Record medication name, dosage, and scheduled time
- **Alarm System**: Enable/disable audio alarms for medication reminders
- **Notification System**: Pop-up notifications with "I've taken it" and "Dismiss" options
- **Medication Log**: Track all medication intake with timestamps and compliance status
- **Audio Alerts**: Generates beep sound when medication is due

### 📊 Activity Checklist Tab
- **Life Skills Tracking**: Monitor hygiene, dressing, and bathing activities
- **Meal Assistance**: Track assistance levels for breakfast, lunch, snacks, and dinner
- **Hydration & Exercise**: Monitor water intake and exercise assistance
- **Assistance Levels**: Five levels from Independent to Dependent
- **Activity Summary**: Real-time summary of all tracked activities

### 🩺 Health Tracking
- **Vital Signs**: Input fields for temperature, blood pressure, heart rate, oxygen level
- **Blood Sugar Monitoring**: Track fasting, after breakfast, and random blood sugar levels
- **Card Layout**: Clean, organized display for each vital sign
- **Time Stamps**: Automatic time recording for all vital sign entries
- **Latest Values**: Display most recent readings for quick reference

### 📅 Appointments
- **Schedule Management**: Add appointments with type, date, time, and notes
- **Appointment Types**: Pre-defined types with icons (Doctor, Dentist, Therapy, etc.)
- **Upcoming View**: Chronologically sorted appointment list
- **Edit/Delete**: Modify or remove appointments as needed

### 📝 Notes and Observations
- **Daily Notes**: Large text area for detailed caregiver observations
- **Notes History**: View last 30 days of notes with date stamps
- **Auto-save**: Automatic saving of notes per patient and date
- **Rich Text Support**: Full text formatting and line breaks preserved

### 📈 Review & Statistics
- **Medication Compliance**: 7-day compliance rate with visual progress bars
- **Task Completion**: Track daily task completion rates
- **Vital Signs Trends**: Monitor frequency of vital sign recordings
- **Activity Overview**: Summary of today's activity tracking
- **Report Generation**: Comprehensive daily reports
- **Share Functionality**: Share reports via Web Share API or clipboard

## Technical Features

### 🔄 Data Persistence
- **localStorage**: All data stored locally in browser
- **Per-Patient Storage**: Separate data storage for each patient
- **Date-based Organization**: Daily data organized by date
- **Automatic Backup**: Data automatically saved on each action

### 🔊 Audio Alerts
- **Web Audio API**: Generates medication reminder sounds
- **Customizable Alarms**: Set alarms for specific medications
- **Daily Recurrence**: Alarms automatically reset for next day
- **Visual Notifications**: Pop-up notifications with action buttons

### 📱 Responsive Design
- **Mobile-First**: Optimized for mobile devices
- **Tablet Support**: Responsive grid layouts
- **Desktop Experience**: Full-featured desktop interface
- **Touch-Friendly**: Large buttons and touch targets

### 🎨 User Interface
- **Modern Design**: Clean, professional healthcare interface
- **Color Coding**: Consistent color scheme with #20B2AA primary color
- **Icons**: FontAwesome icons throughout the interface
- **Visual Feedback**: Hover effects and transitions
- **Accessibility**: Proper contrast and keyboard navigation

## Usage Instructions

### Getting Started

1. **Open the Application**: Open `index.html` in your web browser
2. **Add a Patient**: Click the "+" button in the header to add your first patient
3. **Fill Patient Information**: Enter required details and optionally upload a photo
4. **Select Patient**: Use the dropdown to select the patient you want to track

### Daily Workflow

1. **Start Your Day**: 
   - Select the patient from the dropdown
   - Enter your name as the caregiver
   - Add general observations for the day

2. **Track Activities**:
   - Add daily tasks and check them off as completed
   - Log meals with times and descriptions
   - Record bowel movements using the Bristol scale
   - Monitor sleep patterns

3. **Manage Medications**:
   - Add medications with scheduled times
   - Enable alarms for reminders
   - Mark medications as taken when prompted

4. **Monitor Health**:
   - Record vital signs throughout the day
   - Track blood sugar levels at different times
   - Monitor activity assistance levels

5. **End of Day**:
   - Add final notes and observations
   - Review the day's statistics
   - Generate and share reports if needed

### Navigation

- **Tab System**: Use the tab navigation to switch between different sections
- **Patient Selection**: Always select a patient before entering data
- **Auto-Save**: Most data saves automatically, but use save buttons for confirmation
- **Date Context**: All data is automatically organized by the current date

### Medication Alarms

1. **Setup**: Add medication and check "Enable Alarm"
2. **Automatic Alerts**: Browser will show notification at scheduled time
3. **Audio Signal**: Beep sound will play to alert caregiver
4. **Action Required**: Click "I've taken it" to log the medication
5. **Daily Reset**: Alarms automatically reset for the next day

### Report Generation

1. **Navigate to Review Tab**: Click on the "Review" tab
2. **Generate Report**: Click "Generate Report" button
3. **Review Data**: Check the comprehensive daily summary
4. **Share**: Use "Share Report" to copy to clipboard or share via supported apps

## Data Structure

### Patient Data
- Basic information (name, age, gender)
- Emergency contact details
- Medical history
- Optional photo (base64 encoded)

### Daily Data (per patient, per date)
- Tasks with completion status
- Meal entries with timestamps
- Bowel movement records
- Sleep entries with duration
- Medication logs with compliance
- Activity assistance levels
- Vital sign measurements
- Daily notes and observations

### Medication Data
- Medication details and schedules
- Alarm configurations
- Compliance tracking
- Historical logs

## Browser Requirements

- **Modern Browser**: Chrome 60+, Firefox 55+, Safari 12+, Edge 79+
- **Local Storage**: Must support localStorage API
- **Web Audio API**: Required for medication alarms
- **File API**: Required for photo uploads
- **Responsive Design**: Works on desktop, tablet, and mobile

## Security & Privacy

- **Local Storage Only**: All data stored locally in browser
- **No Cloud Sync**: Data never leaves the user's device
- **HIPAA Considerations**: Suitable for personal use; consult compliance for professional use
- **Data Backup**: Users responsible for backing up browser data

## Troubleshooting

### Common Issues

1. **Data Not Saving**: Ensure localStorage is enabled in browser settings
2. **Alarms Not Working**: Check browser notification permissions
3. **Responsive Issues**: Try refreshing the page or clearing browser cache
4. **Missing Features**: Ensure JavaScript is enabled

### Data Recovery

- **Browser Data**: Use browser's developer tools to export localStorage
- **Backup**: Regularly export data through browser settings
- **Clear Data**: Use browser's clear site data to reset application

## Future Enhancements

- **Data Export**: JSON/CSV export functionality
- **Print Support**: Optimized printing for reports
- **Multi-language**: Support for multiple languages
- **Advanced Analytics**: More detailed statistics and trends
- **Cloud Sync**: Optional cloud storage integration
- **Multi-caregiver**: Support for multiple caregivers per patient

## Contributing

This is a standalone web application. To contribute:

1. Fork the repository
2. Make your changes
3. Test thoroughly across different browsers
4. Submit pull request with description of changes

## License

This application is provided as-is for personal and educational use. Please ensure compliance with local healthcare regulations if using professionally.

## Support

For issues or questions:
- Review this README file
- Check browser console for error messages
- Ensure all requirements are met
- Test in different browsers if issues persist

---

**Note**: This application is designed for personal caregiving assistance. For professional healthcare use, ensure compliance with relevant regulations and data protection laws.