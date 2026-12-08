import '@testing-library/jest-dom';

import { fireEvent, render, screen } from '@testing-library/react';

import { Color } from '../../types/icon';
import { Tooltip } from '../Tooltip';
import Card, { CardProps } from './Card';

function renderCard(props: CardProps) {
  return render(
    <Tooltip.Provider>
      <Card {...props} />
    </Tooltip.Provider>
  );
}

describe('Card Component', () => {
  const mockProps = {
    imageUrl: 'https://example.com/image.jpg',
    tag: ['Use Case'],
    title: 'Sample Title',
    description:
      'This is a sample description that exceeds 100 characters. It is used to test the see more and see less functionality of the Card component.',

    variation: 'collapsed' as 'collapsed',
    iconColor: 'warning' as Color,
  };

  test('renders correctly with given props', () => {
    renderCard(mockProps);

    expect(screen.getByText('Sample Title')).toBeInTheDocument();

    expect(screen.getByText('Use Case')).toBeInTheDocument();
  });

  test('truncates description and toggles see more/see less', () => {
    renderCard(mockProps);

    expect(
      screen.getByText(
        /This is a sample description that exceeds 100 characters/i
      )
    ).toBeInTheDocument();
    expect(screen.getByText('See More')).toBeInTheDocument();

    fireEvent.click(screen.getByText('See More'));

    expect(screen.getByText(mockProps.description)).toBeInTheDocument();
    expect(screen.getByText('See Less')).toBeInTheDocument();

    fireEvent.click(screen.getByText('See Less'));

    expect(
      screen.getByText(
        /This is a sample description that exceeds 100 characters/i
      )
    ).toBeInTheDocument();
  });

  describe('footer logo alt text', () => {
    test('names footer chips by their tooltip', () => {
      renderCard({
        ...mockProps,
        leftFooterChips: [
          { icon: '/health.svg', label: 'Sectors', tooltip: 'Health' },
        ],
        rightFooterChips: [
          {
            icon: '/cdl.png',
            label: 'Published by',
            tooltip: 'CivicDataLab',
          },
        ],
      });

      expect(screen.getByRole('img', { name: 'Health' })).toBeInTheDocument();
      expect(
        screen.getByRole('img', { name: 'CivicDataLab' })
      ).toBeInTheDocument();
      expect(screen.queryByRole('img', { name: 'Logo' })).toBeNull();
    });

    test('falls back to the label when there is no tooltip', () => {
      renderCard({
        ...mockProps,
        leftFooterChips: [{ icon: '/sector.svg', label: 'Sectors' }],
      });

      expect(screen.getByRole('img', { name: 'Sectors' })).toBeInTheDocument();
    });

    test('names collapsed and expanded footerContent logos', () => {
      const footerContent = [
        { icon: '/health.svg', label: 'Sectors', tooltip: 'Health' },
      ];

      const { unmount } = renderCard({ ...mockProps, footerContent });
      expect(screen.getByRole('img', { name: 'Health' })).toBeInTheDocument();
      unmount();

      renderCard({ ...mockProps, variation: 'expanded', footerContent });
      expect(screen.getByRole('img', { name: 'Health' })).toBeInTheDocument();
    });
  });
});
