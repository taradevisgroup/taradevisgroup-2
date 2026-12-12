(() => {
  'use strict';
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#primary-nav');
  const setMenu = (open) => {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    navigation.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
  };
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', event => { if (!event.target.closest('.site-header')) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') { setMenu(false); menuButton.focus(); }
    if (event.key === 'Tab' && menuButton.getAttribute('aria-expanded') === 'true') {
      const last = navigation.querySelector('a:last-child');
      if (event.shiftKey && document.activeElement === menuButton) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); menuButton.focus(); }
    }
  });
  window.matchMedia('(max-width: 1000px)').addEventListener('change', () => setMenu(false));

  // Keep the fact rows aligned in browsers without CSS subgrid support.
  const developmentGrid = document.querySelector('.development-grid');
  let refreshDevelopmentAlignment = () => {};
  if (developmentGrid && !CSS.supports('grid-template-rows', 'subgrid')) {
    const desktopCards = window.matchMedia('(min-width: 901px)');
    const groups = ['.development-heading', '.development-copy'].map(selector =>
      Array.from(developmentGrid.querySelectorAll(selector))
    );
    let alignmentFrame;
    const alignDevelopmentFacts = () => {
      groups.flat().forEach(element => element.style.removeProperty('min-height'));
      if (!desktopCards.matches || developmentGrid.closest('[hidden]')) return;
      const heights = groups.map(elements =>
        Math.ceil(Math.max(...elements.map(element => element.getBoundingClientRect().height)))
      );
      groups.forEach((elements, index) => elements.forEach(element => {
        element.style.minHeight = `${heights[index]}px`;
      }));
    };
    const scheduleAlignment = () => {
      cancelAnimationFrame(alignmentFrame);
      alignmentFrame = requestAnimationFrame(alignDevelopmentFacts);
    };
    refreshDevelopmentAlignment = scheduleAlignment;
    if ('ResizeObserver' in window) new ResizeObserver(scheduleAlignment).observe(developmentGrid);
    window.addEventListener('resize', scheduleAlignment);
    desktopCards.addEventListener('change', scheduleAlignment);
    document.fonts?.ready.then(scheduleAlignment);
    scheduleAlignment();
  }

  // Enhance the destination sections into tabs; both remain readable without JavaScript.
  const developmentTabs = document.querySelector('.development-tabs');
  if (developmentTabs) {
    const tabs = Array.from(developmentTabs.querySelectorAll('[role="tab"]'));
    const selectDevelopmentTab = (selectedTab, focus = false) => {
      tabs.forEach(tab => {
        const selected = tab === selectedTab;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        panel.hidden = !selected;
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
        panel.tabIndex = 0;
      });
      refreshDevelopmentAlignment();
      if (focus) selectedTab.focus();
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectDevelopmentTab(tab));
      tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        selectDevelopmentTab(tabs[next], true);
      });
    });
    selectDevelopmentTab(tabs[0]);
    developmentTabs.hidden = false;
  }

  // Keep the real HubSpot form in charge of validation, consent and submission.
  // The local Purpose selector writes both the existing CRM interest field and
  // submission metadata through HubSpot's public V4 API, including before ready.
  const hubspotFormId = '246d4822-f5ae-4e5f-86f1-abfcca5d1de2';
  const purpose = document.querySelector('#enquiry-purpose');
  let hubspotForm = null;
  const applyPurpose = () => {
    if (!hubspotForm) return;
    const enclave = purpose.value === 'Site visit';
    try {
      hubspotForm.setFieldValue('0-1/im_interested_in', enclave ? 'Tara Devis Enclave' : 'General enquiry');
      hubspotForm.setExtraSubmissionMetadata({ website_project: enclave ? 'Tara Devi Enclave' : 'General enquiry', website_enquiry_intent: purpose.value });
    } catch (error) { console.warn('The selected enquiry purpose could not be applied to HubSpot.', error); }
  };
  purpose.addEventListener('change', applyPurpose);
  document.querySelectorAll('[data-purpose]').forEach(link => link.addEventListener('click', () => {
    purpose.value = link.dataset.purpose;
    applyPurpose();
  }));
  window.addEventListener('hs-form-event:on-ready', event => {
    if (event.detail?.formId !== hubspotFormId) return;
    hubspotForm = window.HubSpotFormsV4?.getFormFromEvent(event);
    if (!hubspotForm) return;
    document.querySelector('#enquiry-form').dataset.hubspotReady = 'true';
    applyPurpose();
  });

  const privacy = document.querySelector('#privacy');
  let privacyTrigger;
  document.querySelectorAll('[data-open-privacy]').forEach(trigger => trigger.addEventListener('click', event => {
    event.preventDefault(); privacyTrigger = trigger; privacy.showModal();
  }));
  privacy.querySelectorAll('.dialog-close, .dialog-close-button').forEach(button => button.addEventListener('click', () => privacy.close()));
  privacy.addEventListener('click', event => {
    if (event.target !== privacy) return;
    const bounds = privacy.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) privacy.close();
  });
  privacy.addEventListener('close', () => privacyTrigger?.focus());
  document.querySelector('a[href="#disclosures"]').addEventListener('click', () => { document.querySelector('#disclosures').open = true; });
  document.querySelector('#year').textContent = String(new Date().getFullYear());
})();
