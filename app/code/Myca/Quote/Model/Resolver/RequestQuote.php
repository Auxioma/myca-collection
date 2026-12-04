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

/**
 * Mutation.mycaRequestQuote : « Demander un devis » depuis le panier du client connecté (envoi ou brouillon).
 * Le panier n'est pas vidé.
 */
class RequestQuote implements ResolverInterface
{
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
        $send = (bool) ($args['send'] ?? false);
        try {
            $cart = $this->customerCart->find($this->customerQuotes->getCustomerId());
            if (!$cart instanceof Cart) {
                throw new LocalizedException(__('Ajoutez au panier les articles et quantités souhaités, puis demandez votre devis.'));
            }
            $quote = $this->quoteManagement->createFromCart(
                $cart,
                $this->customerQuotes->getCustomerId(),
                (string) ($args['note'] ?? ''),
                $send,
                $this->customerQuotes->getAuthorName()
            );
        } catch (LocalizedException $e) {
            return ['success' => false, 'message' => $e->getMessage(), 'quote_id' => null];
        }

        return [
            'success' => true,
            'message' => $send
                ? (string) __('Votre demande de devis %1 est envoyée. MYCA vous répond avec une proposition chiffrée.', $quote->getIncrementId())
                : (string) __('Votre brouillon de devis %1 est enregistré. Vous pourrez l’envoyer depuis « Mes devis ».', $quote->getIncrementId()),
            'quote_id' => (int) $quote->getId(),
        ];
    }
}
