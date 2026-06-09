// import React from 'react'
import { useToast, toast } from './use-toast'

// A small component to interact with and render the toast state
const ToastTestComponent = () => {
  const { toasts } = useToast()

  return (
    <div>
      <div data-testid="toast-count">{toasts.length}</div>
      <button
        data-testid="add-toast"
        onClick={() => toast({ title: 'New Toast', description: 'This is a test toast' })}
      >
        Add Toast
      </button>
      <button
        data-testid="add-toast-long"
        onClick={() => toast({ title: 'Long Toast', duration: Infinity })}
      >
        Add Long Toast
      </button>
      <button
        data-testid="add-toast-short"
        onClick={() => toast({ title: 'Short Toast', duration: 100 })}
      >
        Add Short Toast
      </button>

      <div data-testid="toasts-list">
        {toasts.map((t, index) => (
          <div key={t.id || index} data-testid={`toast-${index}`}>
            <span data-testid={`toast-${index}-title`}>{t.title}</span>
            <button
              data-testid={`toast-${index}-dismiss`}
              onClick={() => t.dismiss()}
            >
              Dismiss
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

describe('useToast hook', () => {
  beforeEach(() => {
    // Clear all toasts before each test
    // To do this, we can just grab all active toasts and dismiss them
    cy.mount(<ToastTestComponent />)
    // There isn't an exposed API to clear the toastStore globally without dismissing,
    // so we'll rely on the mount and dismiss everything manually if they exist.
    cy.get('body').then(($body) => {
      if ($body.find('[data-testid^="toast-"][data-testid$="-dismiss"]').length > 0) {
        cy.get('[data-testid^="toast-"][data-testid$="-dismiss"]').click({ multiple: true })
      }
    })
  })

  it('initially has no toasts', () => {
    cy.get('[data-testid="toast-count"]').should('have.text', '0')
  })

  it('can add a toast', () => {
    cy.get('[data-testid="add-toast"]').click()
    cy.get('[data-testid="toast-count"]').should('have.text', '1')
    cy.get('[data-testid="toast-0-title"]').should('have.text', 'New Toast')
  })

  it('can dismiss a toast manually', () => {
    cy.get('[data-testid="add-toast"]').click()
    cy.get('[data-testid="toast-count"]').should('have.text', '1')
    cy.get('[data-testid="toast-0-dismiss"]').click()
    cy.get('[data-testid="toast-count"]').should('have.text', '0')
  })

  it('respects TOAST_LIMIT (which is 1)', () => {
    // Add first toast
    cy.get('[data-testid="add-toast"]').click()
    cy.get('[data-testid="toast-count"]').should('have.text', '1')
    cy.get('[data-testid="toast-0-title"]').should('have.text', 'New Toast')

    // Add second toast, which should replace the first one due to limit 1
    cy.get('[data-testid="add-toast-long"]').click()
    cy.get('[data-testid="toast-count"]').should('have.text', '1')
    cy.get('[data-testid="toast-0-title"]').should('have.text', 'Long Toast')
  })

  it('auto-dismisses a toast after the duration', () => {
    // Use a fake clock to deterministically control the toast timer
    cy.clock()

    // Add a short toast with 100ms duration
    cy.get('[data-testid="add-toast-short"]').click()
    cy.get('[data-testid="toast-count"]').should('have.text', '1')

    // Advance time to trigger auto dismiss
    cy.tick(150)
    cy.get('[data-testid="toast-count"]').should('have.text', '0')
  })

  it('does not auto-dismiss if duration is Infinity', () => {
    // Use a fake clock so we can advance time without real waiting
    cy.clock()

    cy.get('[data-testid="add-toast-long"]').click()
    cy.get('[data-testid="toast-count"]').should('have.text', '1')

    // Advance time well past typical durations to ensure it does not disappear
    cy.tick(10000)
    cy.get('[data-testid="toast-count"]').should('have.text', '1')
  })
})
