import React, { useState, useEffect, useCallback } from 'react';

const Calendar = () => {
  const [currentMonthIndex, setCurrentMonthIndex] = useState(0);
  const [currentYear, setCurrentYear] = useState(0);
  const [generatedSchedule, setGeneratedSchedule] = useState({});
  const [chapters, setChapters] = useState([]);
  const [scheduleHistory, setScheduleHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isActionInProgress, setIsActionInProgress] = useState(false);
  const [showOverview, setShowOverview] = useState(false);

  const [modals, setModals] = useState({
    extend: false,
    holiday: false,
    delete: false,
    reschedule: false
  });

  const [formData, setFormData] = useState({
    extendTopicDate: '',
    extendDays: '1',
    holidayDate: '',
    holidayReason: '',
    deleteTopicSelect: '',
    deleteChapterSelect: '',
    topicSelect1: '',
    topicSelect2: '',
    chapterSelect1: '',
    chapterSelect2: '',
    insertTopicDate: '',
    insertTopicName: '',
    updateTopicDate: '',
    updateTopicName: ''
  });

  const [activeSection, setActiveSection] = useState('');
  const [analysisResults, setAnalysisResults] = useState({
    deleteTopic: '',
    deleteChapter: ''
  });

  const nationalHolidays = {
    '2025-01-26': 'Republic Day',
    '2025-02-26': 'Maha Shivaratri',
    '2025-03-14': 'Holi',
    '2025-03-31': 'Eid-ul-Fitr',
    '2025-04-18': 'Good Friday',
    '2025-05-12': 'Buddha Purnima',
    '2025-06-07': 'Bakrid / Eid al-Adha',
    '2025-07-07': 'Muharram',
    '2025-08-15': 'Independence Day',
    '2025-08-19': 'Raksha Bandhan',
    '2025-08-26': 'Janmashtami',
    '2025-10-02': 'Gandhi Jayanti',
    '2025-10-20': 'Dussehra',
    '2025-10-21': 'Diwali',
    '2025-11-15': 'Guru Nanak Jayanti',
    '2025-12-25': 'Christmas Day'
  };

  const getDefaultChapters = () => [
    {
      id: 'real_numbers',
      name: 'Real Numbers',
      teachingDays: 15,
      testDays: 1,
      topics: [
        { key: "realNumbersIntro", title: "Introduction", class: "intro" },
        { key: "euclidDivision", title: "Euclid's Division Lemma" },
        { key: "fundamentalTheorem", title: "Fundamental Theorem" },
        { key: "hcfLcm", title: "HCF and LCM" },
        { key: "primeFactorization", title: "Prime Factorization" },
        { key: "rationalNumbers", title: "Rational Numbers" },
        { key: "irrationalNumbers", title: "Irrational Numbers" },
        { key: "realNumberSystem", title: "Real Number System" },
        { key: "decimalRepresentation", title: "Decimal Representation" },
        { key: "operationsReal", title: "Operations on Real Numbers" },
        { key: "propertiesReal", title: "Properties of Real Numbers" },
        { key: "rationalDecimals", title: "Rationals as Decimals" },
        { key: "irrationalProperties", title: "Irrational Properties" },
        { key: "realNumberLine", title: "Real Numbers on Line" },
        { key: "revision1", title: "Chapter Revision" }
      ]
    },
    {
      id: 'polynomials',
      name: 'Polynomials',
      teachingDays: 10,
      testDays: 1,
      topics: [
        { key: "polynomialIntro", title: "Introduction", class: "polynomial" },
        { key: "polynomialTypes", title: "Types of Polynomials", class: "polynomial" },
        { key: "polynomialOperations", title: "Operations", class: "polynomial" },
        { key: "polynomialFactorization", title: "Factorization", class: "polynomial" },
        { key: "polynomialZeros", title: "Zeros of Polynomials", class: "polynomial" },
        { key: "polynomialTheorems", title: "Polynomial Theorems", class: "polynomial" },
        { key: "polynomialGraphs", title: "Graphical Representation", class: "polynomial" },
        { key: "polynomialApplications", title: "Applications", class: "polynomial" },
        { key: "polynomialProblems", title: "Problem Solving", class: "polynomial" },
        { key: "revision2", title: "Chapter Revision", class: "polynomial" }
      ]
    },
    {
      id: 'linearEquations',
      name: 'Pair of Linear Equations in Two Variables',
      teachingDays: 12,
      testDays: 1,
      topics: [
        { key: "linearEqIntro", title: "Introduction", class: "linearEquations" },
        { key: "linearEqGraphical", title: "Graphical Method", class: "linearEquations" },
        { key: "linearEqConsistency", title: "Consistency & Nature of Solutions", class: "linearEquations" },
        { key: "linearEqSubstitution", title: "Substitution Method", class: "linearEquations" },
        { key: "linearEqElimination", title: "Elimination Method", class: "linearEquations" },
        { key: "linearEqReducible", title: "Equations Reducible to Linear Form", class: "linearEquations" },
        { key: "linearEqApplications", title: "Applications (Word Problems)", class: "linearEquations" },
        { key: "linearEqProblems", title: "Problem Solving & Exercises", class: "linearEquations" },
        { key: "revision3", title: "Chapter Revision", class: "linearEquations" }
      ]
    },
    {
      id: "triangles",
      name: "Triangles",
      teachingDays: 12,
      testDays: 1,
      topics: [
        { key: "triangleIntro", title: "Introduction", class: "triangle" },
        { key: "similarFigures", title: "Similar Figures", class: "triangle" },
        { key: "triangleSimilarity", title: "Similarity of Triangles", class: "triangle" },
        { key: "basicProportionality", title: "Basic Proportionality Theorem", class: "triangle" },
        { key: "converseProportionality", title: "Converse of Basic Proportionality", class: "triangle" },
        { key: "similarityCriteriaSAS", title: "SAS Similarity Criterion", class: "triangle" },
        { key: "rhsSimilarity", title: "RHS Criterion (Right-Triangle)", class: "triangle" },
        { key: "triangleApplications", title: "Applications & Examples", class: "triangle" },
        { key: "triangleProblems", title: "Problem Solving / Exercises", class: "triangle" },
        { key: "revision6", title: "Chapter Revision & Summary", class: "triangle" }
      ]
    }
  ];

  const toKey = (date) => date.toISOString().split('T')[0];
  const fromKey = (key) => new Date(key + 'T12:00:00Z');

  const setSchedule = useCallback((date, item) => {
    setGeneratedSchedule(prev => ({
      ...prev,
      [toKey(date)]: item
    }));
  }, []);

  const getNextAvailableSlot = useCallback((afterDate) => {
    let searchDate = new Date(afterDate);
    while (true) {
      searchDate.setUTCDate(searchDate.getUTCDate() + 1);
      const dayOfWeek = searchDate.getUTCDay();
      const isHoliday = generatedSchedule[toKey(searchDate)]?.type === 'holiday';
      if (dayOfWeek !== 0 && dayOfWeek !== 6 && !isHoliday) {
        return searchDate;
      }
    }
  }, [generatedSchedule]);

  const isWorkingDay = useCallback((date) => {
    const dayOfWeek = date.getUTCDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) return false;
    const dateKey = toKey(date);
    const isHoliday = generatedSchedule[dateKey]?.type === 'holiday';
    const isNationalHoliday = nationalHolidays[dateKey];
    return !isHoliday && !isNationalHoliday;
  }, [generatedSchedule]);

  const findChapterByTopicDate = useCallback((dateKey) => {
    const item = generatedSchedule[dateKey];
    if (!item?.chapterId) return null;
    return chapters.find(c => c.id === item.chapterId);
  }, [generatedSchedule, chapters]);

  const markUnsaved = useCallback(() => {
    if (isActionInProgress) return;
    const saveBtn = document.querySelector('.save-btn');
    if (saveBtn) saveBtn.classList.add('unsaved');
  }, [isActionInProgress]);

  const updateHistory = useCallback((state) => {
    setScheduleHistory(prev => {
      const newHistory = historyIndex < prev.length - 1
        ? prev.slice(0, historyIndex + 1)
        : prev;
      return [...newHistory, JSON.parse(JSON.stringify(state))];
    });
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  const saveState = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          className: '10th Class',
          subjectName: 'Mathematics',
          year: 2025,
          chapters: chapters,
          schedule: generatedSchedule
        })
      });

      if (response.ok) {
        const result = await response.json();
        alert("Schedule saved successfully to database!");
        const saveBtn = document.querySelector('.save-btn');
        if (saveBtn) saveBtn.classList.remove('unsaved');

        const currentState = { chapters: chapters, schedule: generatedSchedule };
        updateHistory(currentState);
      } else {
        throw new Error('Failed to save to database');
      }
    } catch (error) {
      console.error('Database save error:', error);
      alert("Failed to save schedule to database. Make sure the server is running!");
    }
  };

  const undoState = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      loadState(scheduleHistory[newIndex]);
    }
  };

  const redoState = () => {
    if (historyIndex < scheduleHistory.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      loadState(scheduleHistory[newIndex]);
    }
  };

  const loadState = (state) => {
    setIsActionInProgress(true);
    setChapters(JSON.parse(JSON.stringify(state.chapters)));
    setGeneratedSchedule(JSON.parse(JSON.stringify(state.schedule)));
    const saveBtn = document.querySelector('.save-btn');
    if (saveBtn) saveBtn.classList.remove('unsaved');
    setIsActionInProgress(false);
  };

  const resetSchedule = () => {
    if (window.confirm("Are you sure you want to reset the entire schedule to its default state? This cannot be undone.")) {
      initializeApp();
    }
  };

  const calculateChapterWorkingDays = () => {
    const chapterDays = {};

    chapters.forEach(chapter => {
      chapterDays[chapter.id] = {
        name: chapter.name,
        count: 0
      };
    });

    Object.values(generatedSchedule).forEach(item => {
      if (item && item.chapterId && ['topic', 'test'].includes(item.type)) {
        if (chapterDays[item.chapterId]) {
          chapterDays[item.chapterId].count++;
        }
      }
    });

    return chapterDays;
  };

  const generateInitialSchedule = () => {
    const newSchedule = {};

    Object.keys(nationalHolidays).forEach(dateKey => {
      const holidayDate = fromKey(dateKey);
      newSchedule[toKey(holidayDate)] = {
        type: 'holiday',
        label: nationalHolidays[dateKey],
        isNational: true
      };
    });

    let currentDate = new Date('2025-05-31T12:00:00Z');

    chapters.forEach(chapter => {

      for (let i = 0; i < chapter.teachingDays; i++) {
        currentDate = getNextAvailableSlotForSchedule(currentDate, newSchedule);
        const topic = chapter.topics[i] || { key: `extra_topic_${i}`, title: `Extra Topic ${i + 1}` };
        newSchedule[toKey(currentDate)] = { type: 'topic', ...topic, chapterId: chapter.id };
      }

      currentDate = getNextAvailableSlotForSchedule(currentDate, newSchedule);
      newSchedule[toKey(currentDate)] = { type: 'test', title: `Test: ${chapter.name}`, class: 'test', chapterId: chapter.id };
    });

    fillEmptyWeekendSlots(newSchedule, fromKey('2025-06-01'), fromKey('2025-12-31'));

    setGeneratedSchedule(newSchedule);
  };

  const getNextAvailableSlotForSchedule = (afterDate, schedule) => {
    let searchDate = new Date(afterDate);
    while (true) {
      searchDate.setUTCDate(searchDate.getUTCDate() + 1);
      const dayOfWeek = searchDate.getUTCDay();
      const isHoliday = schedule[toKey(searchDate)]?.type === 'holiday';
      if (dayOfWeek !== 0 && dayOfWeek !== 6 && !isHoliday) {
        return searchDate;
      }
    }
  };

  const fillEmptyWeekendSlots = (schedule, start, end) => {
    let fillDate = new Date(start);
    while (fillDate < end) {
      const dateKey = toKey(fillDate);
      if (!schedule[dateKey]) {
        const dayOfWeek = fillDate.getUTCDay();
        if (dayOfWeek === 0) schedule[dateKey] = { type: "holiday", label: "Sunday" };
        else if (dayOfWeek === 6) schedule[dateKey] = { type: "assignment", title: "Weekly Assignments", class: "assignment" };
      }
      fillDate.setUTCDate(fillDate.getUTCDate() + 1);
    }
  };

  const shiftScheduleFromDate = (fromDate, shiftReason = 'modification') => {
    const itemsToShift = [];
    const sortedDates = Object.keys(generatedSchedule).sort();

    for (const dateKey of sortedDates) {
      if (dateKey >= toKey(fromDate)) {
        const item = generatedSchedule[dateKey];
        if (item && ['topic', 'test'].includes(item.type)) {
          itemsToShift.push({ ...item });
        }
      }
    }

    setGeneratedSchedule(prev => {
      const newSchedule = { ...prev };

      for (const dateKey of sortedDates) {
        if (dateKey >= toKey(fromDate)) {
          const item = newSchedule[dateKey];
          if (item && ['topic', 'test'].includes(item.type)) {
            delete newSchedule[dateKey];
          }
        }
      }

      let currentDate = new Date(fromDate);
      currentDate.setUTCDate(currentDate.getUTCDate() - 1);

      itemsToShift.forEach(item => {

        do {
          currentDate.setUTCDate(currentDate.getUTCDate() + 1);
          const dayOfWeek = currentDate.getUTCDay();
          const currentDateKey = toKey(currentDate);
          const isHoliday = newSchedule[currentDateKey]?.type === 'holiday' || nationalHolidays[currentDateKey];

          if (dayOfWeek !== 0 && dayOfWeek !== 6 && !isHoliday) {
            newSchedule[toKey(currentDate)] = item;
            break;
          }
        } while (true);
      });

      return newSchedule;
    });
  };

  const openModal = (modalName) => {
    setModals(prev => ({ ...prev, [modalName]: true }));

    if (modalName === 'extend') {
      setActiveSection('extendTopic');
    }
  };

  const closeModal = (modalName) => {
    setModals(prev => ({ ...prev, [modalName]: false }));
    setActiveSection('');
    setFormData({
      extendTopicDate: '',
      extendDays: '1',
      holidayDate: '',
      holidayReason: '',
      deleteTopicSelect: '',
      deleteChapterSelect: '',
      topicSelect1: '',
      topicSelect2: '',
      chapterSelect1: '',
      chapterSelect2: '',
      insertTopicDate: '',
      insertTopicName: '',
      updateTopicDate: '',
      updateTopicName: ''
    });
    setAnalysisResults({
      deleteTopic: '',
      deleteChapter: ''
    });
  };

  const showSection = (sectionName) => {
    setActiveSection(sectionName);
  };

  const analyzeTopicDeletion = () => {
    const dateKey = formData.deleteTopicSelect;

    if (!dateKey) {
      setAnalysisResults(prev => ({ ...prev, deleteTopic: '' }));
      return;
    }

    const item = generatedSchedule[dateKey];
    if (!item || item.type !== 'topic') {
      setAnalysisResults(prev => ({ ...prev, deleteTopic: 'Error: Invalid topic selected.' }));
      return;
    }

    const chapter = findChapterByTopicDate(dateKey);
    const chapterName = chapter ? chapter.name : 'Unknown Chapter';

    setAnalysisResults(prev => ({
      ...prev,
      deleteTopic: `Deleting topic: "${item.title}" from ${chapterName}\nAll subsequent topics and tests will shift forward by one day.`
    }));
  };

  const analyzeChapterDeletion = () => {
    const chapterId = formData.deleteChapterSelect;

    if (!chapterId) {
      setAnalysisResults(prev => ({ ...prev, deleteChapter: '' }));
      return;
    }

    const chapter = chapters.find(c => c.id === chapterId);
    if (!chapter) {
      setAnalysisResults(prev => ({ ...prev, deleteChapter: 'Error: Chapter not found.' }));
      return;
    }

    const totalDays = chapter.teachingDays + chapter.testDays;

    setAnalysisResults(prev => ({
      ...prev,
      deleteChapter: `Warning: This will permanently delete the entire "${chapter.name}" chapter.\nTotal days to be removed: ${totalDays} (${chapter.teachingDays} teaching + ${chapter.testDays} test)\nThe entire schedule will be regenerated without this chapter.`
    }));
  };

  const applyExtendTopic = () => {
    setIsActionInProgress(true);

    const dateKey = formData.extendTopicDate;
    const extendDays = parseInt(formData.extendDays, 10);

    if (!dateKey) {
      alert("Please select a valid topic date to extend.");
      setIsActionInProgress(false);
      return;
    }

    const topicToExtend = { ...generatedSchedule[dateKey] };

    if (topicToExtend.type !== 'topic') {
      alert("The selected date does not contain an extendable topic.");
      setIsActionInProgress(false);
      return;
    }

    const sortedDates = Object.keys(generatedSchedule).sort();
    const selectedDateIndex = sortedDates.indexOf(dateKey);
    const itemsToShift = [];

    for (let i = selectedDateIndex + 1; i < sortedDates.length; i++) {
      const currentDateKey = sortedDates[i];
      const item = generatedSchedule[currentDateKey];
      if (item && ['topic', 'test'].includes(item.type)) {
        itemsToShift.push({ ...item });
      }
    }

    setGeneratedSchedule(prev => {
      const newSchedule = { ...prev };

      for (let i = selectedDateIndex + 1; i < sortedDates.length; i++) {
        const currentDateKey = sortedDates[i];
        const item = newSchedule[currentDateKey];
        if (item && ['topic', 'test'].includes(item.type)) {
          delete newSchedule[currentDateKey];
        }
      }

      return newSchedule;
    });

    setTimeout(() => {
      setGeneratedSchedule(prev => {
        const newSchedule = { ...prev };
        let currentDate = fromKey(dateKey);

        for (let i = 0; i < extendDays; i++) {

          do {
            currentDate.setUTCDate(currentDate.getUTCDate() + 1);
            const dayOfWeek = currentDate.getUTCDay();
            const currentDateKey = toKey(currentDate);
            const isHoliday = newSchedule[currentDateKey]?.type === 'holiday' || nationalHolidays[currentDateKey];

            if (dayOfWeek !== 0 && dayOfWeek !== 6 && !isHoliday) {
              break;
            }
          } while (true);

          const extendedTopic = {
            ...topicToExtend,
            title: `${topicToExtend.title} (Ext. ${i + 1})`,
            type: 'topic',
            key: `${topicToExtend.key}_ext_${i + 1}`
          };
          newSchedule[toKey(currentDate)] = extendedTopic;
        }

        itemsToShift.forEach(item => {

          do {
            currentDate.setUTCDate(currentDate.getUTCDate() + 1);
            const dayOfWeek = currentDate.getUTCDay();
            const currentDateKey = toKey(currentDate);
            const isHoliday = newSchedule[currentDateKey]?.type === 'holiday' || nationalHolidays[currentDateKey];

            if (dayOfWeek !== 0 && dayOfWeek !== 6 && !isHoliday) {
              break;
            }
          } while (true);

          newSchedule[toKey(currentDate)] = item;
        });

        return newSchedule;
      });

      setIsActionInProgress(false);
      closeModal('extend');
      alert(`Topic extended successfully for ${extendDays} day(s)!`);
      markUnsaved();
    }, 100);
  };

  const applyUpdateTopic = () => {
    const dateKey = formData.updateTopicDate;
    const newTopicName = formData.updateTopicName.trim();

    if (!dateKey || !newTopicName) {
      alert("Please select a date and provide a topic name.");
      return;
    }

    const existingItem = generatedSchedule[dateKey];

    let chapterId = null;
    let className = 'topic';

    const sortedDates = Object.keys(generatedSchedule).sort();
    const currentIndex = sortedDates.indexOf(dateKey);

    for (let i = Math.max(0, currentIndex - 10); i < Math.min(sortedDates.length, currentIndex + 10); i++) {
      const nearbyItem = generatedSchedule[sortedDates[i]];
      if (nearbyItem && nearbyItem.chapterId) {
        chapterId = nearbyItem.chapterId;
        className = nearbyItem.class || 'topic';
        break;
      }
    }

    if (!chapterId && chapters.length > 0) {
      chapterId = chapters[0].id;
      className = chapters[0].topics[0]?.class || 'topic';
    }

    const newTopic = {
      type: 'topic',
      title: newTopicName,
      key: existingItem?.key || `modified_${Date.now()}`,
      class: className,
      chapterId: chapterId
    };

    setGeneratedSchedule(prev => ({
      ...prev,
      [dateKey]: newTopic
    }));

    if (existingItem) {
      const oldName = existingItem.title || existingItem.label || 'item';
      alert(`Successfully replaced "${oldName}" with topic: "${newTopicName}"`);
    } else {
      alert(`New topic "${newTopicName}" created on ${dateKey}!`);
    }

    closeModal('extend');
    markUnsaved();
  };

  const applyHoliday = () => {
    const dateKey = formData.holidayDate;
    const reason = formData.holidayReason.trim() || 'Holiday';

    if (!dateKey) {
      alert("Please select a date for the holiday.");
      return;
    }

    setIsActionInProgress(true);
    const holidayDate = fromKey(dateKey);
    const existingItem = generatedSchedule[dateKey];
    const dayOfWeek = holidayDate.getUTCDay();

    if (dayOfWeek === 0 || (existingItem && existingItem.type === 'holiday')) {
      alert(`Date ${dateKey} is already a non-working day.`);
      setIsActionInProgress(false);
      return;
    }

    const sortedDates = Object.keys(generatedSchedule).sort();
    const holidayDateIndex = sortedDates.indexOf(dateKey);
    const itemsToShift = [];

    if (existingItem && ['topic', 'test'].includes(existingItem.type)) {
      itemsToShift.push({ ...existingItem });
    }

    for (let i = holidayDateIndex + 1; i < sortedDates.length; i++) {
      const currentDateKey = sortedDates[i];
      const item = generatedSchedule[currentDateKey];
      if (item && ['topic', 'test'].includes(item.type)) {
        itemsToShift.push({ ...item }); 
      }
    }

    setGeneratedSchedule(prev => {
      const newSchedule = { ...prev };

      for (let i = holidayDateIndex; i < sortedDates.length; i++) {
        const currentDateKey = sortedDates[i];
        const item = newSchedule[currentDateKey];
        if (item && ['topic', 'test'].includes(item.type)) {
          delete newSchedule[currentDateKey];
        }
      }

      newSchedule[dateKey] = { type: 'holiday', label: reason };

      return newSchedule;
    });

    setTimeout(() => {
      setGeneratedSchedule(prev => {
        const newSchedule = { ...prev };
        let currentDate = new Date(holidayDate);

        itemsToShift.forEach(item => {
          do {
            currentDate.setUTCDate(currentDate.getUTCDate() + 1);
            const dayOfWeek = currentDate.getUTCDay();
            const currentDateKey = toKey(currentDate);
            const isHoliday = newSchedule[currentDateKey]?.type === 'holiday' || nationalHolidays[currentDateKey];

            if (dayOfWeek !== 0 && dayOfWeek !== 6 && !isHoliday) {
              break;
            }
          } while (true);

          newSchedule[toKey(currentDate)] = item; 
        });

        return newSchedule;
      });

      setIsActionInProgress(false);
      closeModal('holiday');
      alert(`Date ${dateKey} is now marked as holiday: "${reason}". The schedule has been adjusted.`);
      markUnsaved();
    }, 100);
  };

  const applyInsertTopic = () => {
    const dateKey = formData.insertTopicDate;
    const topicName = formData.insertTopicName.trim();

    if (!dateKey || !topicName) {
      alert("Please provide both a date and topic name.");
      return;
    }

    setIsActionInProgress(true);
    const insertDate = fromKey(dateKey);

    const sortedDates = Object.keys(generatedSchedule).sort();
    const insertDateKey = toKey(insertDate);
    const itemsToShift = [];

    sortedDates.forEach(currentDateKey => {
      if (currentDateKey >= insertDateKey) {
        const item = generatedSchedule[currentDateKey];
        if (item && ['topic', 'test'].includes(item.type)) {
          itemsToShift.push({ ...item }); 
        }
      }
    });

    setGeneratedSchedule(prev => {
      const newSchedule = { ...prev };

      sortedDates.forEach(currentDateKey => {
        if (currentDateKey >= insertDateKey) {
          const item = newSchedule[currentDateKey];
          if (item && ['topic', 'test'].includes(item.type)) {
            delete newSchedule[currentDateKey];
          }
        }
      });

      return newSchedule;
    });

    setTimeout(() => {
      setGeneratedSchedule(prev => {
        const newSchedule = { ...prev };

        let chapterId = null;
        let className = 'topic';

        const currentIndex = sortedDates.indexOf(insertDateKey);
        for (let i = Math.max(0, currentIndex - 5); i < Math.min(sortedDates.length, currentIndex + 5); i++) {
          const nearbyItem = generatedSchedule[sortedDates[i]];
          if (nearbyItem && nearbyItem.chapterId) {
            chapterId = nearbyItem.chapterId;
            className = nearbyItem.class || 'topic';
            break;
          }
        }

        let currentDate = new Date(insertDate);
        currentDate.setUTCDate(currentDate.getUTCDate() - 1);

        do {
          currentDate.setUTCDate(currentDate.getUTCDate() + 1);
          const dayOfWeek = currentDate.getUTCDay();
          const currentDateKey = toKey(currentDate);
          const isHoliday = newSchedule[currentDateKey]?.type === 'holiday' || nationalHolidays[currentDateKey];

          if (dayOfWeek !== 0 && dayOfWeek !== 6 && !isHoliday) {
            break;
          }
        } while (true);

        const newTopic = {
          type: 'topic',
          title: topicName,
          key: `inserted_${Date.now()}`,
          class: className,
          chapterId: chapterId
        };
        newSchedule[toKey(currentDate)] = newTopic;

        itemsToShift.forEach(item => {
          do {
            currentDate.setUTCDate(currentDate.getUTCDate() + 1);
            const dayOfWeek = currentDate.getUTCDay();
            const currentDateKey = toKey(currentDate);
            const isHoliday = newSchedule[currentDateKey]?.type === 'holiday' || nationalHolidays[currentDateKey];

            if (dayOfWeek !== 0 && dayOfWeek !== 6 && !isHoliday) {
              break;
            }
          } while (true);

          newSchedule[toKey(currentDate)] = item; 
        });

        return newSchedule;
      });

      setIsActionInProgress(false);
      closeModal('extend');
      alert(`Topic "${topicName}" inserted successfully on ${dateKey}. The schedule has been adjusted.`);
      markUnsaved();
    }, 100);
  };

  const applyTopicDeletion = () => {
    const dateKey = formData.deleteTopicSelect;

    if (!dateKey || !generatedSchedule[dateKey] || generatedSchedule[dateKey].type !== 'topic') {
      alert("Please select a valid topic to delete.");
      return;
    }

    setIsActionInProgress(true);
    const deletedItem = { ...generatedSchedule[dateKey] };
    const deleteDate = fromKey(dateKey);

    const sortedDates = Object.keys(generatedSchedule).sort();
    const deleteDateIndex = sortedDates.indexOf(dateKey);
    const itemsToShift = [];

    for (let i = deleteDateIndex + 1; i < sortedDates.length; i++) {
      const currentDateKey = sortedDates[i];
      const item = generatedSchedule[currentDateKey];
      if (item && ['topic', 'test'].includes(item.type)) {
        itemsToShift.push({ ...item }); 
      }
    }

    setGeneratedSchedule(prev => {
      const newSchedule = { ...prev };

      delete newSchedule[dateKey];

      for (let i = deleteDateIndex + 1; i < sortedDates.length; i++) {
        const currentDateKey = sortedDates[i];
        const item = newSchedule[currentDateKey];
        if (item && ['topic', 'test'].includes(item.type)) {
          delete newSchedule[currentDateKey];
        }
      }

      return newSchedule;
    });

    setTimeout(() => {
      setGeneratedSchedule(prev => {
        const newSchedule = { ...prev };
        let currentDate = new Date(deleteDate);
        currentDate.setUTCDate(currentDate.getUTCDate() - 1);

        itemsToShift.forEach(item => {
          do {
            currentDate.setUTCDate(currentDate.getUTCDate() + 1);
            const dayOfWeek = currentDate.getUTCDay();
            const currentDateKey = toKey(currentDate);
            const isHoliday = newSchedule[currentDateKey]?.type === 'holiday' || nationalHolidays[currentDateKey];

            if (dayOfWeek !== 0 && dayOfWeek !== 6 && !isHoliday) {
              break;
            }
          } while (true);

          newSchedule[toKey(currentDate)] = item; 
        });

        return newSchedule;
      });

      setIsActionInProgress(false);
      closeModal('delete');
      alert(`Topic "${deletedItem.title}" deleted successfully! The schedule has been adjusted.`);
      markUnsaved();
    }, 100);
  };

  const applyChapterDeletion = () => {
    const chapterId = formData.deleteChapterSelect;

    if (!chapterId) {
      alert("Please select a chapter to delete.");
      return;
    }

    const chapterToDelete = chapters.find(c => c.id === chapterId);
    if (!chapterToDelete) {
      alert("Error: Chapter not found.");
      return;
    }

    setIsActionInProgress(true);

    const sortedDates = Object.keys(generatedSchedule).sort();
    let firstChapterDate = null;

    for (const dateKey of sortedDates) {
      const item = generatedSchedule[dateKey];
      if (item && item.chapterId === chapterId) {
        firstChapterDate = fromKey(dateKey);
        break;
      }
    }

    const itemsToShift = [];
    let chapterStarted = false;

    for (const dateKey of sortedDates) {
      const item = generatedSchedule[dateKey];
      if (item && ['topic', 'test'].includes(item.type)) {
        if (item.chapterId === chapterId) {
          chapterStarted = true; 
        } else if (chapterStarted) {

          itemsToShift.push({ ...item }); 
        }
      }
    }

    setGeneratedSchedule(prev => {
      const newSchedule = { ...prev };

      Object.keys(newSchedule).forEach(dateKey => {
        const item = newSchedule[dateKey];
        if (item && item.chapterId === chapterId) {
          delete newSchedule[dateKey]; 
        }
      });

      sortedDates.forEach(dateKey => {
        const item = newSchedule[dateKey];
        if (item && ['topic', 'test'].includes(item.type) && item.chapterId !== chapterId) {

          const itemDate = fromKey(dateKey);
          if (firstChapterDate && itemDate > firstChapterDate) {
            delete newSchedule[dateKey];
          }
        }
      });

      return newSchedule;
    });

    setChapters(prev => prev.filter(c => c.id !== chapterId));

    setTimeout(() => {
      if (firstChapterDate && itemsToShift.length > 0) {
        setGeneratedSchedule(prev => {
          const newSchedule = { ...prev };
          let currentDate = new Date(firstChapterDate);
          currentDate.setUTCDate(currentDate.getUTCDate() - 1);

          itemsToShift.forEach(item => {
            do {
              currentDate.setUTCDate(currentDate.getUTCDate() + 1);
              const dayOfWeek = currentDate.getUTCDay();
              const currentDateKey = toKey(currentDate);
              const isHoliday = newSchedule[currentDateKey]?.type === 'holiday' || nationalHolidays[currentDateKey];

              if (dayOfWeek !== 0 && dayOfWeek !== 6 && !isHoliday) {
                break;
              }
            } while (true);

            newSchedule[toKey(currentDate)] = item; 
          });

          return newSchedule;
        });
      }

      setIsActionInProgress(false);
      closeModal('delete');
      alert(`Chapter "${chapterToDelete.name}" deleted successfully! The schedule has been adjusted.`);
      markUnsaved();
    }, 100);
  };

  const applyTopicSwap = () => {
    const dateKey1 = formData.topicSelect1;
    const dateKey2 = formData.topicSelect2;

    if (!dateKey1 || !dateKey2 || dateKey1 === dateKey2) {
      alert("Please select two different topics to swap.");
      return;
    }

    const item1 = { ...generatedSchedule[dateKey1] };
    const item2 = { ...generatedSchedule[dateKey2] };

    if (item1.type !== 'topic' || item2.type !== 'topic') {
      alert("Both selected items must be topics.");
      return;
    }

    setGeneratedSchedule(prev => ({
      ...prev,
      [dateKey1]: item2,
      [dateKey2]: item1
    }));

    closeModal('reschedule');
    alert(`Successfully swapped topics:\n"${item1.title}" (${dateKey1}) ↔ "${item2.title}" (${dateKey2})`);
    markUnsaved();
  };

  const applyChapterSwap = () => {
    const chapterId1 = formData.chapterSelect1;
    const chapterId2 = formData.chapterSelect2;

    if (!chapterId1 || !chapterId2 || chapterId1 === chapterId2) {
      alert("Please select two different chapters to swap.");
      return;
    }

    const chapter1 = chapters.find(c => c.id === chapterId1);
    const chapter2 = chapters.find(c => c.id === chapterId2);

    if (!chapter1 || !chapter2) {
      alert("Error: One or both chapters not found.");
      return;
    }

    const chapter1Items = [];
    const chapter2Items = [];
    const sortedDates = Object.keys(generatedSchedule).sort();

    sortedDates.forEach(dateKey => {
      const item = generatedSchedule[dateKey];
      if (item && item.chapterId === chapterId1) {
        chapter1Items.push({ date: dateKey, item: { ...item } });
      } else if (item && item.chapterId === chapterId2) {
        chapter2Items.push({ date: dateKey, item: { ...item } });
      }
    });

    const allDates = [...chapter1Items.map(i => i.date), ...chapter2Items.map(i => i.date)].sort();

    if (allDates.length === 0) {
      alert("No items found for the selected chapters.");
      return;
    }

    setGeneratedSchedule(prev => {
      const newSchedule = { ...prev };
      [...chapter1Items, ...chapter2Items].forEach(({ date }) => {
        delete newSchedule[date];
      });
      return newSchedule;
    });

    setChapters(prev => {
      const newChapters = [...prev];
      const index1 = newChapters.findIndex(c => c.id === chapterId1);
      const index2 = newChapters.findIndex(c => c.id === chapterId2);

      if (index1 !== -1 && index2 !== -1) {
        [newChapters[index1], newChapters[index2]] = [newChapters[index2], newChapters[index1]];
      }
      return newChapters;
    });

    setTimeout(() => {
      let currentDate = fromKey(allDates[0]);
      currentDate.setUTCDate(currentDate.getUTCDate() - 1);

      const reorderedItems = [...chapter2Items.map(i => i.item), ...chapter1Items.map(i => i.item)];

      setGeneratedSchedule(prev => {
        const newSchedule = { ...prev };

        reorderedItems.forEach(item => {

          do {
            currentDate.setUTCDate(currentDate.getUTCDate() + 1);
            const dayOfWeek = currentDate.getUTCDay();
            const currentDateKey = toKey(currentDate);
            const isHoliday = newSchedule[currentDateKey]?.type === 'holiday' || nationalHolidays[currentDateKey];

            if (dayOfWeek !== 0 && dayOfWeek !== 6 && !isHoliday) {
              newSchedule[toKey(currentDate)] = item;
              break;
            }
          } while (true);
        });

        return newSchedule;
      });

      closeModal('reschedule');
      alert(`Successfully swapped chapters:\n"${chapter1.name}" ↔ "${chapter2.name}"\n\nThe schedule has been reorganized.`);
      markUnsaved();
    }, 100);
  };

  const previousMonth = () => {
    if (currentMonthIndex === 0) {
      setCurrentMonthIndex(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonthIndex(prev => prev - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonthIndex === 11) {
      setCurrentMonthIndex(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonthIndex(prev => prev + 1);
    }
  };

  const getChaptersInCurrentMonth = () => {
    const chaptersInMonth = new Set();
    const startDate = new Date(Date.UTC(currentYear, currentMonthIndex, 1));
    const endDate = new Date(Date.UTC(currentYear, currentMonthIndex + 1, 0));
    let loopDate = new Date(startDate);

    while (loopDate <= endDate) {
      const key = toKey(loopDate);
      const item = generatedSchedule[key];
      if (item?.chapterId) {
        chaptersInMonth.add(item.chapterId);
      }
      loopDate.setUTCDate(loopDate.getUTCDate() + 1);
    }
    return chaptersInMonth;
  };

  const renderCalendarDays = () => {
    const days = [];
    const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getUTCDate();
    let firstDayOfMonth = new Date(Date.UTC(currentYear, currentMonthIndex, 1)).getUTCDay();
    firstDayOfMonth = (firstDayOfMonth === 0) ? 6 : firstDayOfMonth - 1;

    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="day"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(Date.UTC(currentYear, currentMonthIndex, day));
      const dateKey = toKey(date);
      const schedule = generatedSchedule[dateKey];

      let dayClass = 'day';
      let content = <div className="day-number">{day}</div>;
      let additionalContent = null;

      if (schedule) {
        const btnClass = schedule.class || schedule.type;

        if (schedule.isNational) {
          dayClass += ' national-holiday';
          additionalContent = <div className="national-holiday-label">{schedule.label}</div>;
        } else if (schedule.type === 'holiday') {
          dayClass += ' holiday';
          additionalContent = <div className="holiday-label">{schedule.label}</div>;
        } else if (['topic', 'test', 'assignment'].includes(schedule.type)) {
          additionalContent = <button className={`topic-btn ${btnClass}`}>{schedule.title}</button>;
        }
      }

      days.push(
        <div key={day} className={dayClass}>
          {content}
          {additionalContent}
        </div>
      );
    }

    return days;
  };

  const renderChapterLegend = () => {
    const chaptersInMonth = getChaptersInCurrentMonth();
    const colorMap = {
      intro: '#007bff',
      polynomial: '#6f42c1',
      linearEquations: '#e83e8c',
      triangle: '#20c997',
      topic: '#28a745'
    };

    if (chaptersInMonth.size === 0) {
      return <div className="legend-item">No chapters scheduled for this month.</div>;
    }

    return Array.from(chaptersInMonth).map(chapterId => {
      const chapter = chapters.find(c => c.id === chapterId);
      if (chapter) {
        const representativeClass = chapter.topics[0]?.class || 'topic';
        const color = colorMap[representativeClass] || '#6c757d';
        return (
          <div key={chapterId} className="legend-item">
            <div className="legend-color-swatch" style={{ backgroundColor: color }}></div>
            <span>{chapter.name}</span>
          </div>
        );
      }
      return null;
    });
  };

  const renderOverviewModal = () => {
    if (!showOverview) return null;

    const chapterDays = calculateChapterWorkingDays();

    return (
      <div className="modal">
        <div className="modal-content">
          <div className="modal-header">
            <h2 className="modal-title">📊 Chapter Overview</h2>
            <button className="close" onClick={() => setShowOverview(false)}>
              &times;
            </button>
          </div>
          <div className="modal-body">
            <div className="overview-grid">
              {Object.entries(chapterDays).map(([chapterId, data]) => (
                <div key={chapterId} className="overview-item">
                  <div className="overview-chapter-name">{data.name}</div>
                  <div className="overview-day-count">{data.count} working days</div>
                </div>
              ))}
            </div>
            <div className="overview-summary">
              <strong>Total Working Days: {Object.values(chapterDays).reduce((sum, data) => sum + data.count, 0)}</strong>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const getTopicOptions = () => {
    const sortedKeys = Object.keys(generatedSchedule).sort();

    return sortedKeys
      .filter(dateKey => {
        const item = generatedSchedule[dateKey];
        return item && item.type === 'topic';
      })
      .map(dateKey => ({
        value: dateKey,
        label: `${dateKey} - ${generatedSchedule[dateKey].title}`
      }));
  };

  const getExtendableTopicOptions = () => {
    return Object.keys(generatedSchedule)
      .sort()
      .filter(dateKey => {
        const item = generatedSchedule[dateKey];
        return item && item.type === 'topic';
      })
      .map(dateKey => ({
        value: dateKey,
        label: `${dateKey} (${generatedSchedule[dateKey].title})`
      }));
  };

  const getWorkingDayOptions = () => {
    const options = [];
    let currentDate = fromKey('2025-06-01');
    const endDate = fromKey('2025-12-31');

    while (currentDate <= endDate) {
      const dayOfWeek = currentDate.getUTCDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        options.push({
          value: toKey(currentDate),
          label: toKey(currentDate)
        });
      }
      currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    }

    return options;
  };

  const getAllDayOptions = () => {
    const options = [];
    let currentDate = fromKey('2025-06-01');
    const endDate = fromKey('2025-12-31');

    while (currentDate <= endDate) {
      const dateKey = toKey(currentDate);
      const dayOfWeek = currentDate.getUTCDay();
      const existingItem = generatedSchedule[dateKey];

      let dayTypeLabel = '';
      if (dayOfWeek === 0) dayTypeLabel = ' (Sunday)';
      else if (dayOfWeek === 6) dayTypeLabel = ' (Saturday)';
      else if (nationalHolidays[dateKey]) dayTypeLabel = ` (${nationalHolidays[dateKey]})`;
      else if (existingItem?.type === 'holiday') dayTypeLabel = ` (Holiday: ${existingItem.label})`;

      let contentLabel = '';
      if (existingItem) {
        if (existingItem.type === 'topic') contentLabel = ` - ${existingItem.title}`;
        else if (existingItem.type === 'test') contentLabel = ` - ${existingItem.title}`;
        else if (existingItem.type === 'assignment') contentLabel = ` - ${existingItem.title}`;
        else if (existingItem.type === 'holiday') contentLabel = ` - ${existingItem.label}`;
      } else {
        contentLabel = ' - (Empty)';
      }

      options.push({
        value: dateKey,
        label: `${dateKey}${dayTypeLabel}${contentLabel}`
      });

      currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    }

    return options;
  };

  const initializeApp = () => {
    const now = new Date();
    setCurrentMonthIndex(now.getMonth());
    setCurrentYear(now.getFullYear());

    const defaultChapters = getDefaultChapters();
    setChapters(defaultChapters);
    setGeneratedSchedule({});

    setTimeout(() => {
      if (defaultChapters.length > 0) {
        const newSchedule = {};

        Object.keys(nationalHolidays).forEach(dateKey => {
          const holidayDate = fromKey(dateKey);
          newSchedule[toKey(holidayDate)] = {
            type: 'holiday',
            label: nationalHolidays[dateKey],
            isNational: true
          };
        });

        let currentDate = new Date('2025-05-31T12:00:00Z');

        defaultChapters.forEach(chapter => {
          for (let i = 0; i < chapter.teachingDays; i++) {
            currentDate = getNextAvailableSlotForSchedule(currentDate, newSchedule);
            const topic = chapter.topics[i] || { key: `extra_topic_${i}`, title: `Extra Topic ${i + 1}` };
            newSchedule[toKey(currentDate)] = { type: 'topic', ...topic, chapterId: chapter.id };
          }

          currentDate = getNextAvailableSlotForSchedule(currentDate, newSchedule);
          newSchedule[toKey(currentDate)] = { type: 'test', title: `Test: ${chapter.name}`, class: 'test', chapterId: chapter.id };
        });

        fillEmptyWeekendSlots(newSchedule, fromKey('2025-06-01'), fromKey('2025-12-31'));

        setGeneratedSchedule(newSchedule);
      }
    }, 100);
  };

  useEffect(() => {
    initializeApp();
  }, []);

  useEffect(() => {
    if (formData.deleteTopicSelect) {
      analyzeTopicDeletion();
    }
  }, [formData.deleteTopicSelect]);

  useEffect(() => {
    if (formData.deleteChapterSelect) {
      analyzeChapterDeletion();
    }
  }, [formData.deleteChapterSelect]);

  const handleFormChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setModals({
        extend: false,
        holiday: false,
        delete: false,
        reschedule: false
      });
      setShowOverview(false);
    }
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 p-5">
      <style jsx>{`
        .container {
          max-width: 1400px;
          margin: 0 auto;
          background: rgba(255, 255, 255, 0.95);
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
        }

        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          text-align: center;
          padding: 30px;
        }

        .header h1 {
          font-size: 2.5rem;
          margin-bottom: 10px;
          font-weight: 300;
        }

        .header p {
          font-size: 1.2rem;
          opacity: 0.9;
          margin-bottom: 20px;
        }

        .action-buttons {
          display: flex;
          justify-content: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-top: 20px;
        }

        .action-btn {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          border: 2px solid rgba(255, 255, 255, 0.3);
          padding: 10px 20px;
          border-radius: 25px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 600;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
        }

        .action-btn:hover {
          background: rgba(255, 255, 255, 0.3);
          border-color: rgba(255, 255, 255, 0.5);
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        }

        .action-btn.extend {
          border-color: #28a745;
        }

        .action-btn.holiday-action {
          border-color: #ffc107;
        }

        .action-btn.reschedule {
          border-color: #17a2b8;
        }

        .action-btn.delete {
          border-color: #dc3545;
        }

        .action-btn.overview {
          border-color: #6f42c1;
        }

        .calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 30px;
          background: #f8f9fa;
          border-bottom: 1px solid #e9ecef;
        }

        .nav-btn, .history-btn {
          background: #007bff;
          color: white;
          border: none;
          width: 40px;
          height: 40px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          transition: all 0.3s;
        }

        .history-btn {
          background: #6c757d;
        }

        .nav-btn:hover, .history-btn:hover {
          opacity: 0.8;
          transform: translateY(-2px);
        }

        .history-btn:disabled {
          background: #adb5bd;
          cursor: not-allowed;
          opacity: 0.5;
          transform: none;
        }

        .history-btn.save-btn.unsaved {
          background: #28a745;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(40, 167, 69, 0.7); }
          70% { box-shadow: 0 0 0 10px rgba(40, 167, 69, 0); }
          100% { box-shadow: 0 0 0 0 rgba(40, 167, 69, 0); }
        }

        .month-display {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .month-title {
          font-size: 1.8rem;
          font-weight: 600;
          color: #343a40;
          text-align: center;
        }

        .calendar {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 1px;
          background: #dee2e6;
          margin: 0;
        }

        .day-header {
          background: #495057;
          color: white;
          padding: 15px;
          text-align: center;
          font-weight: 600;
          font-size: 0.9rem;
        }

        .day {
          background: white;
          min-height: 120px;
          padding: 8px;
          position: relative;
          border: 1px solid #e9ecef;
        }

        .day-number {
          font-weight: 600;
          color: #495057;
          margin-bottom: 8px;
        }

        .day.holiday {
          background: #ffebee;
          border: 1px solid #ffcdd2;
        }

        .day.national-holiday {
          background: #fff3e0;
          border: 2px solid #ff9800;
        }

        .holiday-label {
          background: #f44336;
          color: white;
          font-size: 0.7rem;
          padding: 4px 8px;
          border-radius: 10px;
          text-align: center;
          margin-top: 20px;
        }

        .national-holiday-label {
          background: #ff9800;
          color: white;
          font-size: 0.7rem;
          padding: 4px 8px;
          border-radius: 10px;
          text-align: center;
          margin-top: 20px;
        }

        .topic-btn {
          background: #28a745;
          color: white;
          border: none;
          padding: 6px 10px;
          border-radius: 15px;
          font-size: 0.75rem;
          cursor: pointer;
          width: 100%;
          margin-bottom: 4px;
          transition: all 0.3s;
          text-align: center;
          line-height: 1.2;
          position: relative;
        }

        .topic-btn:hover {
          background: #218838;
          transform: translateY(-1px);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }

        .topic-btn.intro {
          background: #007bff;
        }

        .topic-btn.intro:hover {
          background: #0056b3;
        }

        .topic-btn.test {
          background: #dc3545;
        }

        .topic-btn.test:hover {
          background: #c82333;
        }

        .topic-btn.assignment {
          background: #ffc107;
          color: #212529;
        }

        .topic-btn.assignment:hover {
          background: #e0a800;
        }

        .topic-btn.polynomial {
          background: #6f42c1;
        }

        .topic-btn.polynomial:hover {
          background: #5a32a3;
        }

        .topic-btn.linearEquations {
          background: #e83e8c;
        }

        .topic-btn.linearEquations:hover {
          background: #d91a72;
        }

        .topic-btn.triangle {
          background: #20c997;
        }

        .topic-btn.triangle:hover {
          background: #1aa179;
        }

        .modal {
          position: fixed;
          z-index: 1000;
          left: 0;
          top: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(5px);
        }

        .modal-content {
          background-color: #fefefe;
          margin: 5% auto;
          padding: 0;
          border-radius: 15px;
          width: 90%;
          max-width: 600px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
          animation: modalSlideIn 0.3s ease-out;
        }

        @keyframes modalSlideIn {
          from {
            transform: translateY(-50px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .modal-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 20px 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-radius: 15px 15px 0 0;
        }

        .modal-header.reschedule-header {
          background: linear-gradient(135deg, #17a2b8 0%, #2980b9 100%);
        }

        .modal-header.extend-header {
          background: linear-gradient(135deg, #28a745 0%, #218838 100%);
        }

        .modal-header.delete-header {
          background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
        }

        .modal-header.holiday-header {
          background: linear-gradient(135deg, #ffc107 0%, #e0a800 100%);
        }

        .modal-title {
          font-size: 1.5rem;
          font-weight: 600;
        }

        .close {
          color: white;
          font-size: 28px;
          font-weight: bold;
          cursor: pointer;
          background: none;
          border: none;
          padding: 0;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: background 0.3s;
        }

        .close:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        .modal-body {
          padding: 30px;
        }

        .modal-options {
          display: flex;
          justify-content: center;
          gap: 15px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .modal-section {
          border-top: 1px solid #dee2e6;
          padding-top: 20px;
          margin-top: 20px;
        }

        .form-group {
          margin-bottom: 15px;
        }

        .form-label {
          display: block;
          font-weight: 600;
          color: #495057;
          margin-bottom: 5px;
        }

        .form-control {
          width: 100%;
          padding: 10px 15px;
          border: 1px solid #ced4da;
          border-radius: 8px;
          font-size: 1rem;
          background: white;
        }

        .form-control:focus {
          outline: none;
          border-color: #007bff;
          box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
        }

        .form-check {
          display: flex;
          align-items: center;
          margin-bottom: 15px;
        }

        .form-check-input {
          margin-right: 10px;
          transform: scale(1.2);
        }

        .form-check-label {
          font-weight: 500;
          color: #495057;
          cursor: pointer;
        }

        .btn {
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          margin-right: 10px;
          margin-bottom: 10px;
        }

        .btn-primary {
          background: #007bff;
          color: white;
        }

        .btn-primary:hover {
          background: #0056b3;
          transform: translateY(-1px);
        }

        .btn-secondary {
          background-color: #6c757d;
          color: white;
        }

        .btn-secondary:hover {
          background-color: #545b62;
        }

        .btn-info {
          background-color: #17a2b8;
          color: white;
        }

        .btn-info:hover {
          background-color: #117a8b;
        }

        .btn-success {
          background-color: #28a745;
          color: white;
        }

        .btn-success:hover {
          background-color: #1e7e34;
        }

        .btn-warning {
          background-color: #fd7e14;
          color: white;
        }

        .btn-warning:hover {
          background-color: #e55a00;
        }

        .btn-danger {
          background-color: #dc3545;
          color: white;
        }

        .btn-danger:hover {
          background-color: #c82333;
        }

        .monthly-legend {
          padding: 20px 30px;
          background: #f8f9fa;
          border-top: 1px solid #e9ecef;
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          justify-content: center;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .legend-color-swatch {
          width: 20px;
          height: 20px;
          border-radius: 5px;
          border: 1px solid rgba(0, 0, 0, 0.1);
        }

        .overview-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
          margin-bottom: 20px;
        }

        .overview-item {
          background: #f8f9fa;
          border: 2px solid #e9ecef;
          border-radius: 10px;
          padding: 20px;
          text-align: center;
          transition: all 0.3s ease;
        }

        .overview-item:hover {
          border-color: #007bff;
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }

        .overview-chapter-name {
          font-size: 1.2rem;
          font-weight: 600;
          color: #343a40;
          margin-bottom: 10px;
        }

        .overview-day-count {
          font-size: 1.8rem;
          font-weight: 700;
          color: #007bff;
        }

        .overview-summary {
          background: linear-gradient(135deg, #007bff 0%, #6610f2 100%);
          color: white;
          padding: 20px;
          border-radius: 10px;
          text-align: center;
          font-size: 1.2rem;
        }

        .warning-message {
          background: #fff3cd;
          border: 1px solid #ffeaa7;
          color: #856404;
          padding: 10px 15px;
          border-radius: 8px;
          margin-bottom: 15px;
          font-size: 0.9rem;
          white-space: pre-line;
        }

        .success-message {
          background: #d4edda;
          border: 1px solid #c3e6cb;
          color: #155724;
          padding: 10px 15px;
          border-radius: 8px;
          margin-bottom: 15px;
          font-size: 0.9rem;
        }

        .danger-message {
          background: #f8d7da;
          border: 1px solid #f5c6cb;
          color: #721c24;
          padding: 10px 15px;
          border-radius: 8px;
          margin-bottom: 15px;
          font-size: 0.9rem;
          white-space: pre-line;
        }

        .info-message {
          background: #cff4fc;
          border: 1px solid #b6effb;
          color: #055160;
          padding: 10px 15px;
          border-radius: 8px;
          margin-bottom: 15px;
          font-size: 0.9rem;
        }

        .chapter-info {
          background: #e7f1ff;
          border: 1px solid #b3d7ff;
          padding: 10px 15px;
          border-radius: 8px;
          margin-bottom: 15px;
          font-size: 0.9rem;
        }
      `}</style>

      <div className="container">
        <div className="header">
          <h1>Mathematics Teaching Schedule</h1>
          <p>Class 10th CBSE • 2025</p>
          <div className="action-buttons">
            <button className="action-btn extend" onClick={() => openModal('extend')}>
              📈 Extend & Modify
            </button>
            <button className="action-btn holiday-action" onClick={() => openModal('holiday')}>
              🏖️ Add Holiday
            </button>
            <button className="action-btn reschedule" onClick={() => openModal('reschedule')}>
              🔄 Reschedule
            </button>
            <button className="action-btn delete" onClick={() => openModal('delete')}>
              🗑️ Delete
            </button>
            <button className="action-btn overview" onClick={() => setShowOverview(true)}>
              📊 Overview
            </button>
          </div>
        </div>

        <div className="calendar-header">
          <button className="nav-btn" onClick={previousMonth}>
            &#8249;
          </button>
          <div className="month-display">
            <button
              className="history-btn undo-btn"
              onClick={undoState}
              disabled={historyIndex <= 0}
              title="Undo"
            >
              &#8630;
            </button>
            <h2 className="month-title">
              {monthNames[currentMonthIndex]} {currentYear}
            </h2>
            <button className="history-btn save-btn" onClick={saveState} title="Save">
              &#128190;
            </button>
            <button
              className="history-btn redo-btn"
              onClick={redoState}
              disabled={historyIndex >= scheduleHistory.length - 1}
              title="Redo"
            >
              &#8631;
            </button>
            <button className="history-btn reset-btn" onClick={resetSchedule} title="Reset to Default">
              &#128472;
            </button>
          </div>
          <button className="nav-btn" onClick={nextMonth}>
            &#8250;
          </button>
        </div>

        <div className="calendar">
          <div className="day-header">MON</div>
          <div className="day-header">TUE</div>
          <div className="day-header">WED</div>
          <div className="day-header">THU</div>
          <div className="day-header">FRI</div>
          <div className="day-header">SAT</div>
          <div className="day-header">SUN</div>
          {renderCalendarDays()}
        </div>

        <div className="monthly-legend">
          {renderChapterLegend()}
        </div>
      </div>

      { }
      {renderOverviewModal()}

      { }
      {modals.extend && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header extend-header">
              <h2 className="modal-title">📈 Extend & Modify</h2>
              <button className="close" onClick={() => closeModal('extend')}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-options">
                <button
                  className={`btn ${activeSection === 'extendTopic' ? 'btn-success' : 'btn-secondary'}`}
                  onClick={() => showSection('extendTopic')}
                >
                  Extend Topic
                </button>
                <button
                  className={`btn ${activeSection === 'insertTopic' ? 'btn-success' : 'btn-secondary'}`}
                  onClick={() => showSection('insertTopic')}
                >
                  Insert Topic
                </button>
                <button
                  className={`btn ${activeSection === 'updateTopic' ? 'btn-warning' : 'btn-secondary'}`}
                  onClick={() => showSection('updateTopic')}
                >
                  Modify Topic
                </button>
              </div>

              {activeSection === 'extendTopic' && (
                <div className="modal-section">
                  <h3 className="form-label">Extend Topic</h3>
                  <div className="form-group">
                    <label className="form-label">Select Topic Date:</label>
                    <select
                      className="form-control"
                      value={formData.extendTopicDate}
                      onChange={(e) => handleFormChange('extendTopicDate', e.target.value)}
                    >
                      <option value="">Select Topic</option>
                      {getExtendableTopicOptions().map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Extend for how many days?</label>
                    <select
                      className="form-control"
                      value={formData.extendDays}
                      onChange={(e) => handleFormChange('extendDays', e.target.value)}
                    >
                      <option value="1">1 Day</option>
                      <option value="2">2 Days</option>
                      <option value="3">3 Days</option>
                    </select>
                  </div>
                  {formData.extendTopicDate && (
                    <div className="success-message">
                      TExtension applied successfully.
                    </div>
                  )}
                  <button className="btn btn-success" onClick={applyExtendTopic}>
                    Apply Extension
                  </button>
                </div>
              )}

              {activeSection === 'insertTopic' && (
                <div className="modal-section">
                  <h3 className="form-label">Insert New Topic</h3>
                  <div className="form-group">
                    <label className="form-label">Select Date to Insert Topic:</label>
                    <select
                      className="form-control"
                      value={formData.insertTopicDate}
                      onChange={(e) => handleFormChange('insertTopicDate', e.target.value)}
                    >
                      <option value="">Select Date</option>
                      {getWorkingDayOptions().map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Topic Name:</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter topic name"
                      value={formData.insertTopicName}
                      onChange={(e) => handleFormChange('insertTopicName', e.target.value)}
                    />
                  </div>
                  {formData.insertTopicDate && formData.insertTopicName && (
                    <div className="success-message">
                      This will insert "{formData.insertTopicName}" on {formData.insertTopicDate} and shift all subsequent items.
                    </div>
                  )}
                  <button className="btn btn-success" onClick={applyInsertTopic}>
                    Insert Topic
                  </button>
                </div>
              )}

              { }
              {activeSection === 'updateTopic' && (
                <div className="modal-section">
                  <h3 className="form-label">Modify Topic</h3>
                  <div className="info-message">
                    <strong>📝 This will replace any existing content on the selected date with a new topic</strong><br />
                    Works on any date: weekdays, weekends, holidays, or empty slots.
                  </div>
                  <div className="form-group">
                    <label className="form-label">Select Date:</label>
                    <select
                      className="form-control"
                      value={formData.updateTopicDate}
                      onChange={(e) => handleFormChange('updateTopicDate', e.target.value)}
                    >
                      <option value="">Select Date</option>
                      {getAllDayOptions().map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Topic Name:</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter topic name"
                      value={formData.updateTopicName}
                      onChange={(e) => handleFormChange('updateTopicName', e.target.value)}
                    />
                  </div>
                  {formData.updateTopicDate && formData.updateTopicName && (
                    <div className="success-message">
                      ✅ Ready to create/replace with: <strong>"{formData.updateTopicName}"</strong> on {formData.updateTopicDate}
                    </div>
                  )}
                  <button
                    className="btn btn-warning"
                    onClick={applyUpdateTopic}
                    disabled={!formData.updateTopicDate || !formData.updateTopicName}
                  >
                    Replace with New Topic
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      { }
      {modals.holiday && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header holiday-header">
              <h2 className="modal-title">🏖️ Add Holiday</h2>
              <button className="close" onClick={() => closeModal('holiday')}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Select Date to mark as Holiday:</label>
                <select
                  className="form-control"
                  value={formData.holidayDate}
                  onChange={(e) => handleFormChange('holidayDate', e.target.value)}
                >
                  <option value="">Select Date</option>
                  {getWorkingDayOptions().map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Holiday Reason:</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., School Event, Festival, etc."
                  value={formData.holidayReason}
                  onChange={(e) => handleFormChange('holidayReason', e.target.value)}
                />
              </div>
              {formData.holidayDate && (
                <div className="warning-message">
                  This will mark {formData.holidayDate} as a holiday and shift all subsequent scheduled items by one day.
                </div>
              )}
              <button className="btn btn-primary" onClick={applyHoliday}>
                Set Holiday
              </button>
            </div>
          </div>
        </div>
      )}

      { }
      {modals.delete && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header delete-header">
              <h2 className="modal-title">🗑️ Delete</h2>
              <button className="close" onClick={() => closeModal('delete')}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-options">
                <button
                  className={`btn ${activeSection === 'deleteTopic' ? 'btn-danger' : 'btn-secondary'}`}
                  onClick={() => showSection('deleteTopic')}
                >
                  Delete Topic
                </button>
                <button
                  className={`btn ${activeSection === 'deleteChapter' ? 'btn-danger' : 'btn-secondary'}`}
                  onClick={() => showSection('deleteChapter')}
                >
                  Delete Chapter
                </button>
              </div>

              {activeSection === 'deleteTopic' && (
                <div className="modal-section">
                  <h3 className="form-label">Delete a Topic</h3>
                  <div className="form-group">
                    <label className="form-label">Select Topic to Delete:</label>
                    <select
                      className="form-control"
                      value={formData.deleteTopicSelect}
                      onChange={(e) => handleFormChange('deleteTopicSelect', e.target.value)}
                    >
                      <option value="">Select a topic...</option>
                      {getTopicOptions().map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {analysisResults.deleteTopic && (
                    <div className="warning-message">
                      {analysisResults.deleteTopic}
                    </div>
                  )}
                  <button
                    className="btn btn-danger"
                    onClick={applyTopicDeletion}
                    disabled={!formData.deleteTopicSelect}
                  >
                    Delete Topic
                  </button>
                </div>
              )}

              {activeSection === 'deleteChapter' && (
                <div className="modal-section">
                  <h3 className="form-label">Delete a Chapter</h3>
                  <div className="form-group">
                    <label className="form-label">Select Chapter to Delete:</label>
                    <select
                      className="form-control"
                      value={formData.deleteChapterSelect}
                      onChange={(e) => handleFormChange('deleteChapterSelect', e.target.value)}
                    >
                      <option value="">Select a chapter...</option>
                      {chapters.map(chapter => (
                        <option key={chapter.id} value={chapter.id}>
                          {chapter.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {analysisResults.deleteChapter && (
                    <div className="danger-message">
                      {analysisResults.deleteChapter}
                    </div>
                  )}
                  <button
                    className="btn btn-danger"
                    onClick={applyChapterDeletion}
                    disabled={!formData.deleteChapterSelect}
                  >
                    Delete Chapter
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      { }
      {modals.reschedule && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header reschedule-header">
              <h2 className="modal-title">🔄 Reschedule</h2>
              <button className="close" onClick={() => closeModal('reschedule')}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-options">
                <button
                  className={`btn ${activeSection === 'swapTopics' ? 'btn-info' : 'btn-secondary'}`}
                  onClick={() => showSection('swapTopics')}
                >
                  Swap Topics
                </button>
                <button
                  className={`btn ${activeSection === 'swapChapters' ? 'btn-info' : 'btn-secondary'}`}
                  onClick={() => showSection('swapChapters')}
                >
                  Swap Chapters
                </button>
              </div>

              {activeSection === 'swapTopics' && (
                <div className="modal-section">
                  <h3 className="form-label">Swap Two Topics</h3>
                  <div className="form-group">
                    <label className="form-label">First Topic:</label>
                    <select
                      className="form-control"
                      value={formData.topicSelect1}
                      onChange={(e) => handleFormChange('topicSelect1', e.target.value)}
                    >
                      <option value="">Select first topic...</option>
                      {getTopicOptions().map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Second Topic:</label>
                    <select
                      className="form-control"
                      value={formData.topicSelect2}
                      onChange={(e) => handleFormChange('topicSelect2', e.target.value)}
                    >
                      <option value="">Select second topic...</option>
                      {getTopicOptions().filter(option => option.value !== formData.topicSelect1).map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {formData.topicSelect1 && formData.topicSelect2 && (
                    <div className="success-message">
                      This will swap the positions of the two selected topics in the schedule.
                    </div>
                  )}
                  <button
                    className="btn btn-info"
                    onClick={applyTopicSwap}
                    disabled={!formData.topicSelect1 || !formData.topicSelect2}
                  >
                    Swap Topics
                  </button>
                </div>
              )}

              {activeSection === 'swapChapters' && (
                <div className="modal-section">
                  <h3 className="form-label">Swap Two Chapters</h3>
                  <div className="form-group">
                    <label className="form-label">First Chapter:</label>
                    <select
                      className="form-control"
                      value={formData.chapterSelect1}
                      onChange={(e) => handleFormChange('chapterSelect1', e.target.value)}
                    >
                      <option value="">Select first chapter...</option>
                      {chapters.map(chapter => (
                        <option key={chapter.id} value={chapter.id}>
                          {chapter.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Second Chapter:</label>
                    <select
                      className="form-control"
                      value={formData.chapterSelect2}
                      onChange={(e) => handleFormChange('chapterSelect2', e.target.value)}
                    >
                      <option value="">Select second chapter...</option>
                      {chapters.filter(chapter => chapter.id !== formData.chapterSelect1).map(chapter => (
                        <option key={chapter.id} value={chapter.id}>
                          {chapter.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {formData.chapterSelect1 && formData.chapterSelect2 && (
                    <div className="warning-message">
                      This will swap the order of the two selected chapters and regenerate the entire schedule accordingly.
                    </div>
                  )}
                  <button
                    className="btn btn-info"
                    onClick={applyChapterSwap}
                    disabled={!formData.chapterSelect1 || !formData.chapterSelect2}
                  >
                    Swap Chapters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;