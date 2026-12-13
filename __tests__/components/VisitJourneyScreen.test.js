import React from 'react';
import { Alert } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import VisitJourneyScreen from '../../components/VisitJourneyScreen';

it('lets a user erase retained visits after tracking was turned off', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const history = {
    consent: { historyEnabled: false },
    sessions: [{ id: 'visit', departementCode: '75' }],
    stats: { visitedCount: 1, totalSlots: 96, progressRatio: 1 / 96, topDepartments: [] },
    setHistoryEnabled: jest.fn(),
    deleteHistory: jest.fn(),
  };
  const refresh = jest.fn();
  try {
    render(<VisitJourneyScreen visible visitHistory={history} onRefreshLocationTracking={refresh} />);
    expect(screen.queryByText('Exporter')).toBeNull();
    fireEvent.press(screen.getByText('Supprimer l’historique'));
    expect(history.deleteHistory).not.toHaveBeenCalled();
    const actions = alert.mock.calls[0][2];
    expect(actions.some(action => action.style === 'cancel')).toBe(true);
    await act(async () => actions.find(action => action.style === 'destructive').onPress());
    expect(history.setHistoryEnabled).toHaveBeenCalledWith(false);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(history.deleteHistory).toHaveBeenCalledTimes(1);
  } finally {
    alert.mockRestore();
  }
});
