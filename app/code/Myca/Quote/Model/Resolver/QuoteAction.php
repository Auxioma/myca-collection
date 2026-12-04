<?php

declare(strict_types=1);

namespace Myca\Quote\Model\Resolver;

use Magento\Framework\Exception\LocalizedException;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;
use Magento\Quote\Model\Quote as Cart;
use Myca\Quote\Model\CustomerQuotes;
use Myca\Quote\Model\GraphQl\CustomerCart;
use Myca\Quote\Model\GraphQl\QuotePresenter;
use Myca\Quote\Model\QuoteManagement;
use Myca\Quote\Model\QuoteStatus;

/**
 * Mutation.mycaQuoteAction : envoyer un brouillon, accepter, refuser, annuler, transformer en commande
 * (mêmes règles que le contrôleur devis/action de la page Hyvä).
 */
class QuoteAction implements ResolverInterface
{
    private const ACTIONS = [
        'envoyer' => QuoteStatus::REQUESTED,
        'accepter' => QuoteStatus::ACCEPTED,
        'refuser' => QuoteStatus::REFUSED,
        'annuler' => QuoteStatus::CANCELED,
    ];

    public function __construct(
        private readonly QuotePresenter $presenter,
        private readonly CustomerQuotes $customerQuotes,
        private readonly QuoteManagement $quoteManagement,
        private readonly CustomerCart $customerCart
    ) {
    }

    public function resolve(Field $field, $context, ResolveInfo $info, ?array $value = null, ?array $args = null)
    {
        $this->presenter->requireCustomer($context);
        $quote = $this->customerQuotes->get((int) ($args['id'] ?? 0));
        if ($quote === null) {
            return ['success' => false, 'message' => (string) __('Ce devis est introuvable.'), 'quote_id' => null];
        }
        $action = (string) ($args['action'] ?? '');
        try {
            if ($action === 'commander') {
                $cart = $this->customerCart->get($this->customerQuotes->getCustomerId());
                if (!$cart instanceof Cart) {
                    throw new LocalizedException(__('Votre panier est indisponible.'));
                }
                $this->quoteManagement->convertToCart($quote, $cart);

                return [
                    'success' => true,
                    'message' => (string) __('Les articles du devis %1 sont dans votre panier, aux prix convenus.', $quote->getIncrementId()),
                    'quote_id' => (int) $quote->getId(),
                ];
            }
            if (!isset(self::ACTIONS[$action])) {
                throw new LocalizedException(__('Action inconnue.'));
            }
            $this->quoteManagement->changeStatus(
                $quote,
                self::ACTIONS[$action],
                QuoteStatus::ACTOR_CUSTOMER,
                $this->customerQuotes->getAuthorName(),
                (string) ($args['message'] ?? '')
            );
        } catch (LocalizedException $e) {
            return ['success' => false, 'message' => $e->getMessage(), 'quote_id' => (int) $quote->getId()];
        }

        return [
            'success' => true,
            'message' => (string) __('Le devis %1 est à jour.', $quote->getIncrementId()),
            'quote_id' => (int) $quote->getId(),
        ];
    }
}
