<?php

declare(strict_types=1);

namespace Myca\Core\Plugin;

use Magento\Customer\Controller\Account\CreatePassword;
use Magento\Framework\App\Config\ScopeConfigInterface;
use Magento\Framework\App\RequestInterface;
use Magento\Framework\Controller\Result\RedirectFactory;
use Magento\Store\Model\ScopeInterface;

/**
 * Front headless (Next.js) : le lien « Choisir un nouveau mot de passe » des e-mails Magento pointe vers
 * customer/account/createPassword de Magento. Si l'URL du front est configurée, on y renvoie le visiteur
 * avec les mêmes paramètres (token, email) ; la page Next appelle ensuite la mutation resetPassword.
 * Sans configuration, le comportement Magento (Hyvä) est inchangé.
 */
class RedirectPasswordResetToHeadless
{
    public const XML_PATH_FRONT_URL = 'myca_core/headless/front_url';

    public function __construct(
        private readonly ScopeConfigInterface $scopeConfig,
        private readonly RequestInterface $request,
        private readonly RedirectFactory $redirectFactory
    ) {
    }

    public function aroundExecute(CreatePassword $subject, callable $proceed)
    {
        $frontUrl = rtrim((string) $this->scopeConfig->getValue(self::XML_PATH_FRONT_URL, ScopeInterface::SCOPE_STORE), '/');
        $token = (string) $this->request->getParam('token');
        if ($frontUrl === '' || $token === '') {
            return $proceed();
        }
        $query = ['token' => $token];
        $email = (string) $this->request->getParam('email');
        if ($email !== '') {
            $query['email'] = $email;
        }

        return $this->redirectFactory->create()
            ->setUrl($frontUrl . '/customer/account/createPassword?' . http_build_query($query));
    }
}
